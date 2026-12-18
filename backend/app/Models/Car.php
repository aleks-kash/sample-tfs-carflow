<?php

namespace App\Models;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use Database\Factories\CarFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

/**
 * Represents an individual car entity.
 *
 * @property int $k_car Primary identifier of the car.
 * @property int $k_car_model Foreign key referencing the car model (and its manufacturer).
 * @property int|null $k_dealer Optional foreign key referencing the dealer.
 * @property CarSize $id_size Body size category enum.
 * @property CarColor $id_color Exterior color enum.
 * @property CarFuel $id_fuel Fuel propulsion category enum.
 * @property int $i_year Model production year.
 * @property string $m_price Decimal price string with 2 decimal places.
 * @property \Illuminate\Support\Carbon|null $dtu_create UTC creation timestamp.
 * @property \Illuminate\Support\Carbon|null $dtu_update UTC last update timestamp.
 */
class Car extends BaseModel
{
    /** @use HasFactory<CarFactory> */
    use HasFactory;

    /**
     * Primary key column name.
     *
     * @var string
     */
    protected $primaryKey = 'k_car';

    /**
     * The attributes that are mass assignable:
     * - `k_car_model`: Foreign key referencing the car model.
     * - `k_dealer`: Optional foreign key referencing the dealer.
     * - `id_size`: Body size enum numeric ID (`CarSize`).
     * - `id_color`: Exterior color enum numeric ID (`CarColor`).
     * - `id_fuel`: Fuel propulsion enum numeric ID (`CarFuel`).
     * - `i_year`: Model production year.
     * - `m_price`: Decimal price amount string.
     *
     * @var list<string>
     */
    protected $fillable = [
        'k_car_model',
        'k_dealer',
        'id_size',
        'id_color',
        'id_fuel',
        'i_year',
        'm_price',
    ];

    /**
     * Returns attribute casting definitions:
     * - `id_size`: Casts numeric ID to `CarSize` enum.
     * - `id_color`: Casts numeric ID to `CarColor` enum.
     * - `id_fuel`: Casts numeric ID to `CarFuel` enum.
     * - `i_year`: Casts production year to integer.
     * - `m_price`: Casts price to decimal string with 2 decimal places.
     *
     * @return array{
     *     id_size: class-string<CarSize>,
     *     id_color: class-string<CarColor>,
     *     id_fuel: class-string<CarFuel>,
     *     i_year: string,
     *     m_price: string
     * }
     */
    protected function casts(): array
    {
        return [
            'id_size' => CarSize::class,
            'id_color' => CarColor::class,
            'id_fuel' => CarFuel::class,
            'i_year' => 'integer',
            'm_price' => 'decimal:2',
        ];
    }

    /**
     * Car model (which also links to the manufacturer).
     *
     * @return BelongsTo<CarModel, $this>
     */
    public function carModel(): BelongsTo
    {
        return $this->belongsTo(CarModel::class, 'k_car_model', 'k_car_model');
    }

    /**
     * Manufacturer of this car resolved through its car model.
     *
     * @return HasOneThrough<Manufacturer, CarModel, $this>
     */
    public function manufacturer(): HasOneThrough
    {
        return $this->hasOneThrough(
            Manufacturer::class,
            CarModel::class,
            'k_car_model',
            'k_manufacturer',
            'k_car_model',
            'k_manufacturer'
        );
    }

    /**
     * Dealer currently holding this car, if assigned.
     *
     * @return BelongsTo<Dealer, $this>
     */
    public function dealer(): BelongsTo
    {
        return $this->belongsTo(Dealer::class, 'k_dealer', 'k_dealer');
    }
}
