{{-- Admin panel look, from the Student Portal of ciss-app: green menu, hover cards, green phone menu --}}
<style>
    .sidebar .nav-link.active {
        color: #000 !important;
        background-color: #65ac86 !important;
    }

    /* Collapsed sidebar: icons only, no active background */
    .sidebar.collapsed .nav-link.active,
    .sidebar.collapsed .nav-link:hover {
        background-color: transparent !important;
        color: #198754 !important;
    }

    .content.full {
        margin-left: 60px;
    }

    /* Footer sits beside the sidebar (240px, 60px when collapsed) */
    .content .content-footer {
        left: 240px;
        z-index: 99;
        transition: left 0.3s;
    }

    .content.full .content-footer {
        left: 60px;
    }

    .card-hover {
        transition: transform 0.25s ease, box-shadow 0.25s ease;
    }

    .card-hover:hover {
        transform: translateY(-3px);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
    }

    a.card-link-reset,
    a.card-link-reset:hover {
        color: inherit;
        text-decoration: none;
    }

    .portal-welcome {
        background: linear-gradient(135deg, #2f7a55, #1f5a39);
    }

    .blink-status {
        font-size: 12px;
        animation: blinkPulse 1.2s infinite;
    }

    @keyframes blinkPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: .3; transform: scale(1.3); }
    }

    /* Month calendar of the dashboard */
    .portal-calendar {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 4px;
    }

    .portal-calendar .day {
        padding: 4px 0;
        border-radius: 6px;
    }

    .portal-calendar .day.today {
        background-color: #04401f;
        color: #fff;
        font-weight: 600;
    }

    /* main.css keeps the light-theme grey, which is too faint on dark */
    [data-bs-theme="dark"] .text-secondary,
    [data-bs-theme="dark"] .text-muted {
        color: #adb5bd !important;
    }

    #content {
        padding-bottom: 60px !important;
    }

    @media (max-width: 991.98px) {
        .sidebar {
            z-index: 1045; /* slides in over the topbar and the overlay */
        }

        .bottom-nav {
            background: rgba(12, 110, 69, 0.95);
        }

        .bottom-nav .nav-item {
            color: #fff;
        }

        .bottom-nav .nav-item.active {
            background: rgba(37, 37, 37, 0.3);
            border-radius: 10px;
        }

        /* Room for the phone menu below the last card */
        #content {
            padding-bottom: 90px !important;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .card-hover,
        .card-animate {
            transition: none;
        }

        .blink-status {
            animation: none;
        }
    }
</style>
