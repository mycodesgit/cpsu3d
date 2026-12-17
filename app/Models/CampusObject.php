<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CampusObject extends Model
{
    public const TYPES = ['building', 'road', 'tree', 'person', 'facility', 'vehicle'];

    /** Everything the editor reads and writes, besides the id. */
    public const FIELDS = [
        'type', 'preset', 'name', 'x', 'z', 'rotation', 'width', 'depth', 'height',
        'color', 'roof_color', 'points', 'curve', 'move', 'roam',
    ];

    public $incrementing = false;

    protected $keyType = 'string';

    protected $guarded = [];

    protected $casts = [
        'x' => 'float',
        'z' => 'float',
        'rotation' => 'float',
        'width' => 'float',
        'depth' => 'float',
        'height' => 'float',
        'curve' => 'float',
        'roam' => 'float',
        'points' => 'array',
    ];
}
