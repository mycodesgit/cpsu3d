@extends('layouts.master_admin')

@section('title', 'Dashboard')

@section('workspace')
    @php
        // Month calendar: blank cells before the 1st, then the days (Philippine date, whatever the app timezone is)
        $today = now('Asia/Manila');
        $month = $today->copy()->startOfMonth();
    @endphp

    <div class="mb-6">
        <x-admin.page-header title="Dashboard" description="CPSU Campus 3D · Kabankalan City" />

        <div class="row g-4 mb-5">
            <div class="col-lg-9">
                <div class="row g-4">
                    <div class="col-lg-7">
                        <div class="card card-animate border-0 shadow-sm rounded-3 text-white h-100 portal-welcome">
                            <div class="card-body p-4">
                                <div class="d-flex align-items-center">
                                    <div class="me-4 d-none d-lg-inline">
                                        <div class="bg-white rounded-4 p-3 opacity-75">
                                            <i class="ti ti-building-community text-success fs-1"></i>
                                        </div>
                                    </div>
                                    <div>
                                        <small>Welcome Back</small>
                                        <h2 class="fw-bold mb-2 text-white">Admin</h2>
                                        <p class="mb-3">
                                            Manage the 3D map of the campus: add buildings, roads, trees, people, vehicles and facilities exactly where you want them.
                                        </p>
                                        <a href="{{ route('admin.campus.index') }}" wire:navigate class="btn btn-light btn-sm text-dark rounded-pill px-4">
                                            <i class="ti ti-circle-dot-filled text-success blink-status"></i> Open the 3D campus
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-5">
                        <div class="row g-3 h-100">
                            {{-- $counts is null while the database is not ready --}}
                            @foreach ([
                                ['Buildings:', $counts['building'] ?? 0, 'ti ti-building'],
                                ['Roads:', $counts['road'] ?? 0, 'ti ti-road'],
                                ['Trees:', $counts['tree'] ?? 0, 'ti ti-tree'],
                                ['People & Vehicles:', ($counts['person'] ?? 0) + ($counts['vehicle'] ?? 0), 'ti ti-users'],
                            ] as [$label, $total, $icon])
                                <div class="col-6">
                                    <x-admin.status-card :label="$label" :value="$counts === null ? 'No database' : number_format($total)" :icon="$icon" :on="$counts === null ? false : null" />
                                </div>
                            @endforeach
                        </div>
                    </div>
                </div>

                <div class="row g-3 mt-1">
                    <x-admin.service-card title="CPSU Campus 3D" text="View the campus, and add, change or remove anything on it."
                        icon="ti ti-building-community" :url="route('admin.campus.index')" link="Open Campus">
                        <span class="text-success">Editor</span>
                    </x-admin.service-card>

                    <x-admin.service-card title="People & Vehicles" text="Put students, employees, faculty, cars and motorcycles on the campus."
                        icon="ti ti-users" :url="route('admin.campus.index', ['add' => 'person'])" link="Add People">
                        <span class="text-success">Moving</span>
                    </x-admin.service-card>
                </div>

                @foreach ([
                    ['ti ti-eye', 'Vision', 'CPSU as the leading technology-driven multi-disciplinary University by 2030.'],
                    ['ti ti-target', 'Mission', 'CPSU is committed to produce competent graduates who can generate and extend technologies in multi-disciplinary areas beneficial to the community.'],
                    ['ti ti-chart-area', 'Goal', 'To provide efficient, quality, technology-driven and Gender-sensitive Products and Services.'],
                ] as [$icon, $heading, $text])
                    <div class="card card-animate mt-3 p-4 border border-secondary border-opacity-25 rounded-3">
                        <div class="d-flex gap-3">
                            <div class="icon-shape icon-md bg-body-tertiary rounded-2 p-2">
                                <i class="{{ $icon }} fs-4"></i>
                            </div>
                            <div>
                                <h2 class="mb-2 fs-4">{{ $heading }}</h2>
                                <p class="fw-normal mb-0">{{ $text }}</p>
                            </div>
                        </div>
                    </div>
                @endforeach
            </div>

            <div class="col-lg-3">
                <div class="card card-animate p-4">
                    <div class="d-flex flex-wrap justify-content-between align-items-center mb-3">
                        <h6 class="fw-bold mb-0"><i class="ti ti-calendar me-1"></i> Calendar</h6>
                        <small class="text-muted fw-semibold">{{ $month->format('F Y') }}</small>
                    </div>
                    <div class="portal-calendar text-center small">
                        @foreach (['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as $weekday)
                            <div class="text-muted fw-semibold">{{ $weekday }}</div>
                        @endforeach
                        @for ($i = 0; $i < $month->dayOfWeek; $i++)
                            <div></div>
                        @endfor
                        @for ($day = 1; $day <= $month->daysInMonth; $day++)
                            <div @class(['day', 'today' => $day === $today->day])>{{ $day }}</div>
                        @endfor
                    </div>
                </div>
            </div>
        </div>
    </div>
@endsection
