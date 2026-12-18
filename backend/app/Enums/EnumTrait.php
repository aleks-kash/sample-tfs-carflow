<?php

namespace App\Enums;

/**
 * Trait for int-backed Enum classes with numeric IDs and string SID codes.
 *
 * @property-read int $value Positive numeric ID of the enum case.
 * @property-read string $name Constant-style name of the enum case.
 * @method static list<static> cases() Returns all cases defined on the enum.
 */
trait EnumTrait
{
    /**
     * Returns the normalized SID string value for the given element name.
     *
     * @param string $s_name Element name.
     * @return string Uppercase SID string value.
     */
    public static function constantSid(string $s_name): string
    {
        return strtoupper($s_name);
    }

    /**
     * Returns a list of all valid enum cases indexed by positive numeric IDs:
     * - Key: positive numeric ID (`int`).
     * - Value: enum case instance (`static`).
     *
     * @return array<int, static>
     * @throws \LogicException When the enum has no valid positive integer cases.
     */
    public static function all(): array
    {
        /**
         * Function-scoped cache of enum cases indexed by class name and numeric ID:
         * - Key: fully-qualified enum class name (`string`).
         * - Value: map of numeric ID (`int`) to enum case (`static`).
         *
         * @var array<string, array<int, static>> $a_cache
         */
        static $a_cache = [];

        $s_class = static::class;

        if (isset($a_cache[$s_class])) {
            return $a_cache[$s_class];
        }

        $a_all = [];
        foreach (static::cases() as $eid_item) {
            if (!is_int($eid_item->value) || $eid_item->value <= 0) {
                continue;
            }

            $a_all[$eid_item->value] = $eid_item;
        }

        if ($a_all === []) {
            throw new \LogicException(sprintf(
                'Enum %s has no valid positive integer SID cases.',
                static::class
            ));
        }

        $a_cache[$s_class] = $a_all;

        return $a_all;
    }

    /**
     * Returns all valid positive numeric IDs defined by this enum.
     *
     * @return list<int> List of numeric enum case IDs.
     */
    public static function values(): array
    {
        return array_keys(static::all());
    }

    /**
     * Returns all normalized SID string codes defined by this enum.
     *
     * @return list<string> List of uppercase SID codes.
     */
    public static function sids(): array
    {
        $a_sids = [];
        foreach (static::all() as $eid_item) {
            $a_sids[] = static::constantSid($eid_item->name);
        }

        return $a_sids;
    }

    /**
     * Returns the default element (the case with the smallest positive numeric ID).
     *
     * @return static The default enum case.
     */
    public static function default(): static
    {
        $a_id_list = array_keys(static::all());
        $id_min = min($a_id_list);

        return static::idSid($id_min);
    }

    /**
     * Returns the default numeric ID of the enum.
     *
     * @return int The default numeric ID.
     */
    public static function defaultId(): int
    {
        return static::default()->value;
    }

    /**
     * Returns the default SID code of the enum.
     *
     * @return string Uppercase SID code.
     */
    public static function defaultSid(): string
    {
        return static::constantSid(static::default()->name);
    }

    /**
     * Returns a random enum element.
     *
     * @return static A random enum case.
     */
    public static function random(): static
    {
        $a_all = static::all();

        return $a_all[array_rand($a_all)];
    }

    /**
     * Returns a random numeric ID from the enum.
     *
     * @return int A random numeric ID.
     */
    public static function randomId(): int
    {
        return static::random()->value;
    }

    /**
     * Returns a random SID code from the enum.
     *
     * @return string A random uppercase SID code.
     */
    public static function randomSid(): string
    {
        return static::constantSid(static::random()->name);
    }

    /**
     * Checks if an element with the given numeric ID exists.
     *
     * @param int $id_value Numeric ID to check.
     * @return bool True if the ID exists, false otherwise.
     */
    public static function idExists(int $id_value): bool
    {
        return isset(static::all()[$id_value]);
    }

    /**
     * Finds an enum element by its numeric ID.
     *
     * @param int $id_value Numeric ID to search for.
     * @return static Matching enum case.
     * @throws \InvalidArgumentException When the ID is not found.
     */
    public static function idSid(int $id_value): static
    {
        if (!static::idExists($id_value)) {
            throw new \InvalidArgumentException(sprintf(
                'Unknown SID %d for enum %s',
                $id_value,
                static::class
            ));
        }

        return static::all()[$id_value];
    }

    /**
     * Checks if an element with the given letter code exists (case-insensitive).
     *
     * @param string $sid_code Letter code to check.
     * @return bool True if the code exists, false otherwise.
     */
    public static function sidExists(string $sid_code): bool
    {
        $sid_target = static::constantSid($sid_code);

        foreach (static::all() as $eid_item) {
            if (static::constantSid($eid_item->name) === $sid_target) {
                return true;
            }
        }

        return false;
    }

    /**
     * Finds an enum element by its letter code (case-insensitive).
     *
     * @param string $sid_code Letter code to search for.
     * @return static Matching enum case.
     * @throws \InvalidArgumentException When the code is not found.
     */
    public static function sidId(string $sid_code): static
    {
        $sid_target = static::constantSid($sid_code);

        foreach (static::all() as $eid_item) {
            if (static::constantSid($eid_item->name) === $sid_target) {
                return $eid_item;
            }
        }

        throw new \InvalidArgumentException(sprintf(
            'Unknown code "%s" for enum %s',
            $sid_code,
            static::class
        ));
    }
}
