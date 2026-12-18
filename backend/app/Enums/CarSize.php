<?php

namespace App\Enums;

/**
 * Enumerates supported car body size categories.
 *
 * Last ID: 6
 */
enum CarSize: int
{
    use EnumTrait;

    /**
     * Subcompact or city car body class.
     */
    case SMALL = 1;

    /**
     * Compact hatchback or small sedan body class.
     */
    case COMPACT = 2;

    /**
     * Midsize family sedan or wagon body class.
     */
    case MIDSIZE = 3;

    /**
     * Fullsize executive sedan or large touring body class.
     */
    case FULLSIZE = 4;

    /**
     * Sport utility vehicle or crossover body class.
     */
    case SUV = 5;

    /**
     * Pickup truck or utility chassis body class.
     */
    case TRUCK = 6;
}
