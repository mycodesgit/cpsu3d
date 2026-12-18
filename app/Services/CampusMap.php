<?php

namespace App\Services;

use App\Models\CampusObject;
use Illuminate\Support\Facades\DB;

/** Reads and writes the objects of the 3D campus map. */
class CampusMap
{
    /** Every object, without empty fields (there are over a thousand trees, so this keeps the response small). */
    public function all(): array
    {
        return CampusObject::query()
            ->get()
            ->map(fn (CampusObject $object) => array_filter($object->only(['id', ...CampusObject::FIELDS]), fn ($value) => $value !== null))
            ->all();
    }

    /** The campus traced from the map. */
    public function defaults(): array
    {
        return json_decode(file_get_contents(database_path('data/campus-default.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * The middle of the default campus, cut round and moved to (0, 0): the floating island on the login page.
     * Only the default map (the public site development plan), so the login page shows nothing that was added later.
     */
    public function island(float $cx = -75, float $cz = 20, float $radius = 280): array
    {
        $inside = fn (float $x, float $z, float $pad = 0) => hypot($x - $cx, $z - $cz) < $radius - $pad;
        $island = [];

        foreach ($this->defaults() as $o) {
            if ($o['type'] === 'road') {
                foreach ($this->clip($o['points'], $cx, $cz, $radius - 3) as $i => $points) {
                    $island[] = ['id' => "{$o['id']}-{$i}", 'points' => array_map(fn ($p) => [round($p[0] - $cx, 1), round($p[1] - $cz, 1)], $points)] + $o;
                }

                continue;
            }
            if ($o['type'] === 'tree' ? ! $inside($o['x'], $o['z'], 4) : ! $this->cornersInside($o, $inside)) {
                continue;
            }
            $island[] = ['x' => round($o['x'] - $cx, 1), 'z' => round($o['z'] - $cz, 1)] + $o;
        }

        return ['radius' => $radius, 'objects' => $island];
    }

    /** Are all four corners of a building or facility on the island? */
    private function cornersInside(array $o, callable $inside): bool
    {
        $a = deg2rad($o['rotation'] ?? 0);
        $w = ($o['width'] ?? 1) / 2;
        $d = ($o['depth'] ?? 1) / 2;
        foreach ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as [$u, $v]) {
            if (! $inside($o['x'] + $u * $w * cos($a) - $v * $d * sin($a), $o['z'] + $u * $w * sin($a) + $v * $d * cos($a), 2)) {
                return false;
            }
        }

        return true;
    }

    /** The parts of a line that are inside the circle, each as a list of points */
    private function clip(array $points, float $cx, float $cz, float $r): array
    {
        $parts = [];
        $current = [];
        for ($i = 1; $i < count($points); $i++) {
            [$ax, $az] = $points[$i - 1];
            [$bx, $bz] = $points[$i];
            // Where the segment a + t (b - a) crosses the circle: t1 and t2
            $dx = $bx - $ax;
            $dz = $bz - $az;
            $fx = $ax - $cx;
            $fz = $az - $cz;
            $A = $dx * $dx + $dz * $dz;
            $B = 2 * ($fx * $dx + $fz * $dz);
            $C = $fx * $fx + $fz * $fz - $r * $r;
            $disc = $B * $B - 4 * $A * $C;
            if ($A == 0 || $disc <= 0) {
                continue;
            }
            $t1 = max(0, (-$B - sqrt($disc)) / (2 * $A));
            $t2 = min(1, (-$B + sqrt($disc)) / (2 * $A));
            if ($t1 >= $t2) {
                continue;
            }
            $start = [$ax + $dx * $t1, $az + $dz * $t1];
            $end = [$ax + $dx * $t2, $az + $dz * $t2];
            if (! $current || $t1 > 0) {
                if (count($current) > 1) {
                    $parts[] = $current;
                }
                $current = [$start];
            }
            $current[] = $end;
            if ($t2 < 1) {
                $parts[] = $current;
                $current = [];
            }
        }
        if (count($current) > 1) {
            $parts[] = $current;
        }

        return array_values(array_filter($parts, fn ($p) => hypot($p[0][0] - end($p)[0], $p[0][1] - end($p)[1]) > 4));
    }

    /** Number of objects per type, e.g. ['building' => 110, 'tree' => 1400]. */
    public function counts(): array
    {
        return CampusObject::query()
            ->selectRaw('type, count(*) as total')
            ->groupBy('type')
            ->pluck('total', 'type')
            ->map(fn ($total) => (int) $total)
            ->all();
    }

    public function save(array $objects, array $deletedIds): void
    {
        DB::transaction(function () use ($objects, $deletedIds) {
            foreach (array_chunk($deletedIds, 500) as $ids) {
                CampusObject::whereIn('id', $ids)->delete();
            }
            $this->write($objects);
        });
    }

    public function restoreDefaults(): void
    {
        DB::transaction(function () {
            CampusObject::query()->delete();
            $this->write($this->defaults());
        });
    }

    private function write(array $objects): void
    {
        $rows = array_map(function (array $object) {
            $row = ['id' => $object['id']];
            foreach (CampusObject::FIELDS as $field) {
                $row[$field] = $object[$field] ?? null;
            }
            $row['rotation'] ??= 0;
            // upsert() skips the model casts
            $row['points'] = $row['points'] === null ? null : json_encode($row['points']);

            return $row;
        }, $objects);

        foreach (array_chunk($rows, 200) as $chunk) {
            CampusObject::upsert($chunk, ['id'], CampusObject::FIELDS);
        }
    }
}
