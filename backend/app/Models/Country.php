<?php

namespace App\Models;

use Database\Factories\CountryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Represents a country reference entity.
 *
 * @property int $k_country Primary identifier of the country.
 * @property string $text_name Unique country name.
 * @property string $s_code Unique ISO country code (e.g. DE, US, JP).
 * @property \Illuminate\Support\Carbon|null $dtu_create UTC creation timestamp.
 * @property \Illuminate\Support\Carbon|null $dtu_update UTC last update timestamp.
 */
class Country extends BaseModel
{
    /** @use HasFactory<CountryFactory> */
    use HasFactory;

    /**
     * Primary key column name.
     *
     * @var string
     */
    protected $primaryKey = 'k_country';

    /**
     * The attributes that are mass assignable:
     * - `text_name`: Unique country name.
     * - `s_code`: Unique uppercase ISO country code.
     *
     * @var list<string>
     */
    protected $fillable = [
        'text_name',
        's_code',
    ];

    /**
     * Cities located in this country.
     *
     * @return HasMany<City, $this>
     */
    public function cities(): HasMany
    {
        return $this->hasMany(City::class, 'k_country', 'k_country');
    }

    /**
     * Manufacturers headquartered in this country.
     *
     * @return HasMany<Manufacturer, $this>
     */
    public function manufacturers(): HasMany
    {
        return $this->hasMany(Manufacturer::class, 'k_country', 'k_country');
    }
}
