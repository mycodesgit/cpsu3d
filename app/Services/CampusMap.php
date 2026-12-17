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
