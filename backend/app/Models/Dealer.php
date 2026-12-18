<?php

namespace App\Models;

use Database\Factories\DealerFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

/**
 * Represents a car dealership entity.
 *
 * @property int $k_dealer Primary identifier of the dealer.
 * @property int $k_city Foreign key referencing the city where the dealership operates.
 * @property string $text_name Dealership name.
 * @property int $i_employees Total number of employees at the dealership.
 * @property \Illuminate\Support\Carbon|null $dtu_create UTC creation timestamp.
 * @property \Illuminate\Support\Carbon|null $dtu_update UTC last update timestamp.
 */
class Dealer extends BaseModel
{
    /** @use HasFactory<DealerFactory> */
    use HasFactory;

    /**
     * Primary key column name.
     *
     * @var string
     */
    protected $primaryKey = 'k_dealer';

    /**
     * The attributes that are mass assignable:
     * - `k_city`: Foreign key referencing the city where the dealership operates.
     * - `text_name`: Dealership name.
     * - `i_employees`: Total number of employees at the dealership.
     *
     * @var list<string>
     */
    protected $fillable = [
        'k_city',
        'text_name',
        'i_employees',
    ];

    /**
     * Returns attribute casting definitions:
     * - `i_employees`: Casts employee count to integer.
     *
     * @return array{i_employees: string}
     */
    protected function casts(): array
    {
        return [
            'i_employees' => 'integer',
        ];
    }

    /**
     * City in which this dealership operates.
     *
     * @return BelongsTo<City, $this>
     */
    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'k_city', 'k_city');
    }

    /**
     * Country in which this dealership operates, resolved through its city.
     *
     * @return HasOneThrough<Country, City, $this>
     */
    public function country(): HasOneThrough
    {
        return $this->hasOneThrough(
            Country::class,
            City::class,
            'k_city',
            'k_country',
            'k_city',
            'k_country'
        );
    }

    /**
     * Manufacturers represented by this dealership.
     *
     * @return BelongsToMany<Manufacturer, $this>
     */
    public function manufacturers(): BelongsToMany
    {
        return $this->belongsToMany(
            Manufacturer::class,
            'manufacturer_dealer',
            'k_dealer',
            'k_manufacturer'
        );
    }

    /**
     * Cars currently assigned to this dealership.
     *
     * @return HasMany<Car, $this>
     */
    public function cars(): HasMany
    {
        return $this->hasMany(Car::class, 'k_dealer', 'k_dealer');
    }
}
