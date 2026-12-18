<?php

namespace App\Models;

use Database\Factories\CityFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Represents a city reference entity belonging to a country.
 *
 * @property int $k_city Primary identifier of the city.
 * @property int $k_country Foreign key referencing the parent country.
 * @property string $text_name City name (unique within its country).
 * @property \Illuminate\Support\Carbon|null $dtu_create UTC creation timestamp.
 * @property \Illuminate\Support\Carbon|null $dtu_update UTC last update timestamp.
 */
class City extends BaseModel
{
    /** @use HasFactory<CityFactory> */
    use HasFactory;

    /**
     * Primary key column name.
     *
     * @var string
     */
    protected $primaryKey = 'k_city';

    /**
     * The attributes that are mass assignable:
     * - `k_country`: Foreign key referencing the parent country.
     * - `text_name`: City name.
     *
     * @var list<string>
     */
    protected $fillable = [
        'k_country',
        'text_name',
    ];

    /**
     * Country in which this city is located.
     *
     * @return BelongsTo<Country, $this>
     */
    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'k_country', 'k_country');
    }

    /**
     * Dealers operating in this city.
     *
     * @return HasMany<Dealer, $this>
     */
    public function dealers(): HasMany
    {
        return $this->hasMany(Dealer::class, 'k_city', 'k_city');
    }
}
