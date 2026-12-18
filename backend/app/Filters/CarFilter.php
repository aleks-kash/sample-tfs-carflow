<?php

namespace App\Filters;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Applies multi-parameter filtering and sorting to Car Eloquent queries.
 */
class CarFilter
{
    /**
     * Allowed columns for sorting cars:
     * - `k_car`: Car primary key.
     * - `i_year`: Production year.
     * - `m_price`: Decimal price.
     * - `dtu_create`: Creation timestamp.
     *
     * @var list<string>
     */
    private const ALLOWED_SORTS = [
        'k_car',
        'i_year',
        'm_price',
        'dtu_create',
    ];

    /**
     * Applies validated filter parameters to the car query builder.
     *
     * @param Builder<\App\Models\Car> $o_query Eloquent query builder instance.
     * @param array{
     *     a_manufacturer_keys?: list<int>,
     *     a_car_model_keys?: list<int>,
     *     a_dealer_keys?: list<int>,
     *     a_size_ids?: list<int>,
     *     a_color_ids?: list<int>,
     *     a_fuel_ids?: list<int>,
     *     i_year_from?: int,
     *     i_year_to?: int,
     *     m_price_from?: numeric-string|int|float,
     *     m_price_to?: numeric-string|int|float,
     *     text_search?: string,
     *     s_sort?: string
     * } $a_params Validated query parameters.
     * @return Builder<\App\Models\Car>
     */
    public function apply(Builder $o_query, array $a_params): Builder
    {
        if (!empty($a_params['a_manufacturer_keys'])) {
            $a_mfr_keys = $a_params['a_manufacturer_keys'];
            $o_query->whereHas('carModel', function (Builder $o_sub) use ($a_mfr_keys): void {
                $o_sub->whereIn('k_manufacturer', $a_mfr_keys);
            });
        }

        if (!empty($a_params['a_car_model_keys'])) {
            $o_query->whereIn('k_car_model', $a_params['a_car_model_keys']);
        }

        if (!empty($a_params['a_dealer_keys'])) {
            $o_query->whereIn('k_dealer', $a_params['a_dealer_keys']);
        }

        if (!empty($a_params['a_size_ids'])) {
            $o_query->whereIn('id_size', $a_params['a_size_ids']);
        }

        if (!empty($a_params['a_color_ids'])) {
            $o_query->whereIn('id_color', $a_params['a_color_ids']);
        }

        if (!empty($a_params['a_fuel_ids'])) {
            $o_query->whereIn('id_fuel', $a_params['a_fuel_ids']);
        }

        if (isset($a_params['i_year_from'])) {
            $o_query->where('i_year', '>=', (int) $a_params['i_year_from']);
        }

        if (isset($a_params['i_year_to'])) {
            $o_query->where('i_year', '<=', (int) $a_params['i_year_to']);
        }

        if (isset($a_params['m_price_from'])) {
            $o_query->where('m_price', '>=', $a_params['m_price_from']);
        }

        if (isset($a_params['m_price_to'])) {
            $o_query->where('m_price', '<=', $a_params['m_price_to']);
        }

        if (!empty($a_params['text_search'])) {
            $text_term = trim((string) $a_params['text_search']);
            if ($text_term !== '') {
                $is_pgsql = DB::getDriverName() === 'pgsql';
                $o_query->whereHas('carModel', function (Builder $o_sub) use ($text_term, $is_pgsql): void {
                    if ($is_pgsql) {
                        $o_sub->where('text_name', 'ilike', '%'.$text_term.'%');
                    } else {
                        $o_sub->whereRaw('LOWER(text_name) LIKE ?', ['%'.mb_strtolower($text_term).'%']);
                    }
                });
            }
        }

        $this->applySorting($o_query, isset($a_params['s_sort']) ? (string) $a_params['s_sort'] : null);

        return $o_query;
    }

    /**
     * Applies sorting to the car query using the allowed sort columns whitelist.
     *
     * @param Builder<\App\Models\Car> $o_query Eloquent query builder instance.
     * @param string|null $s_sort Sort specification (prefix `-` for descending).
     * @return void
     */
    private function applySorting(Builder $o_query, ?string $s_sort): void
    {
        if ($s_sort === null || $s_sort === '') {
            $o_query->orderByDesc('k_car');
            return;
        }

        $s_direction = str_starts_with($s_sort, '-') ? 'desc' : 'asc';
        $s_column = ltrim($s_sort, '-');

        if (in_array($s_column, self::ALLOWED_SORTS, true)) {
            $o_query->orderBy($s_column, $s_direction);
        } else {
            $o_query->orderByDesc('k_car');
        }
    }
}
