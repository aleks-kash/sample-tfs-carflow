<?php

namespace App\Filters;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Applies multi-parameter filtering and sorting to Dealer Eloquent queries.
 */
class DealerFilter
{
    /**
     * Allowed columns for sorting dealers:
     * - `k_dealer`: Dealer primary key.
     * - `text_name`: Dealership name.
     * - `i_employees`: Employee count.
     * - `dtu_create`: Creation timestamp.
     *
     * @var list<string>
     */
    private const ALLOWED_SORTS = [
        'k_dealer',
        'text_name',
        'i_employees',
        'dtu_create',
    ];

    /**
     * Applies validated filter parameters to the dealer query builder.
     *
     * @param Builder<\App\Models\Dealer> $o_query Eloquent query builder instance.
     * @param array{
     *     a_manufacturer_keys?: list<int>,
     *     a_country_keys?: list<int>,
     *     a_city_keys?: list<int>,
     *     i_employees_from?: int,
     *     i_employees_to?: int,
     *     text_search?: string,
     *     s_sort?: string
     * } $a_params Validated query parameters.
     * @return Builder<\App\Models\Dealer>
     */
    public function apply(Builder $o_query, array $a_params): Builder
    {
        if (!empty($a_params['a_manufacturer_keys'])) {
            $a_mfr_keys = $a_params['a_manufacturer_keys'];
            $o_query->whereHas('manufacturers', function (Builder $o_sub) use ($a_mfr_keys): void {
                $o_sub->whereIn('manufacturers.k_manufacturer', $a_mfr_keys);
            });
        }

        if (!empty($a_params['a_country_keys'])) {
            $a_country_keys = $a_params['a_country_keys'];
            $o_query->whereHas('city', function (Builder $o_sub) use ($a_country_keys): void {
                $o_sub->whereIn('k_country', $a_country_keys);
            });
        }

        if (!empty($a_params['a_city_keys'])) {
            $o_query->whereIn('k_city', $a_params['a_city_keys']);
        }

        if (isset($a_params['i_employees_from'])) {
            $o_query->where('i_employees', '>=', (int) $a_params['i_employees_from']);
        }

        if (isset($a_params['i_employees_to'])) {
            $o_query->where('i_employees', '<=', (int) $a_params['i_employees_to']);
        }

        if (!empty($a_params['text_search'])) {
            $text_term = trim((string) $a_params['text_search']);
            if ($text_term !== '') {
                if (DB::getDriverName() === 'pgsql') {
                    $o_query->where('text_name', 'ilike', '%'.$text_term.'%');
                } else {
                    $o_query->whereRaw('LOWER(text_name) LIKE ?', ['%'.mb_strtolower($text_term).'%']);
                }
            }
        }

        $this->applySorting($o_query, isset($a_params['s_sort']) ? (string) $a_params['s_sort'] : null);

        return $o_query;
    }

    /**
     * Applies sorting to the dealer query using the allowed sort columns whitelist.
     *
     * @param Builder<\App\Models\Dealer> $o_query Eloquent query builder instance.
     * @param string|null $s_sort Sort specification (prefix `-` for descending).
     * @return void
     */
    private function applySorting(Builder $o_query, ?string $s_sort): void
    {
        if ($s_sort === null || $s_sort === '') {
            $o_query->orderByDesc('k_dealer');
            return;
        }

        $s_direction = str_starts_with($s_sort, '-') ? 'desc' : 'asc';
        $s_column = ltrim($s_sort, '-');

        if (in_array($s_column, self::ALLOWED_SORTS, true)) {
            $o_query->orderBy($s_column, $s_direction);
        } else {
            $o_query->orderByDesc('k_dealer');
        }
    }
}
