<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Admin menu
    |--------------------------------------------------------------------------
    |
    | Shown in the sidebar (grouped) and in the phone menu. "active" holds the
    | route name patterns that keep the item highlighted.
    |
    */

    'menu' => [
        'Main' => [
            ['route' => 'admin.dashboard', 'active' => 'admin.dashboard', 'label' => 'Dashboard', 'short' => 'Home', 'icon' => 'ti ti-layout-grid'],
        ],
        'Campus' => [
            ['route' => 'admin.campus.index', 'active' => 'admin.campus.*', 'label' => 'CPSU Campus 3D', 'short' => 'Campus 3D', 'icon' => 'ti ti-building-community'],
        ],
        'System' => [
            ['route' => 'admin.settings', 'active' => 'admin.settings*', 'label' => 'Settings', 'short' => 'Settings', 'icon' => 'ti ti-settings'],
        ],
    ],

];
