<?php

namespace App\Models;

use Database\Factories\ManufacturerFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

/**
 * Represents an automotive manufacturer entity.
 *
 * @property int $k_manufacturer Primary identifier of the manufacturer.
 * @property int $k_country Foreign key referencing the country of origin.
 * @property string $text_name Unique manufacturer name.
 * @property \Illuminate\Support\Carbon|null $dtu_create UTC creation timestamp.
 * @property \Illuminate\Support\Carbon|null $dtu_update UTC last update timestamp.
 */
class Manufacturer extends BaseModel
{
    /** @use HasFactory<ManufacturerFactory> */
    use HasFactory;

    /**
     * Primary key column name.
     *
     * @var string
     */
    protected $primaryKey = 'k_manufacturer';

    /**
     * The attributes that are mass assignable:
     * - `k_country`: Foreign key referencing the country of origin.
     * - `text_name`: Unique manufacturer name.
     *
     * @var list<string>
     */
    protected $fillable = [
        'k_country',
        'text_name',
    ];

    /**
     * Country of origin for this manufacturer.
     *
     * @return BelongsTo<Country, $this>
     */
    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'k_country', 'k_country');
    }

    /**
     * Car models produced by this manufacturer.
     *
     * @return HasMany<CarModel, $this>
     */
    public function carModels(): HasMany
    {
        return $this->hasMany(CarModel::class, 'k_manufacturer', 'k_manufacturer');
    }

    /**
     * Dealers authorized to sell this manufacturer's vehicles.
     *
     * @return BelongsToMany<Dealer, $this>
     */
    public function dealers(): BelongsToMany
    {
        return $this->belongsToMany(
            Dealer::class,
            'manufacturer_dealer',
            'k_manufacturer',
            'k_dealer'
        );
    }

    /**
     * Cars produced by this manufacturer through its car models.
     *
     * @return HasManyThrough<Car, CarModel, $this>
     */
    public function cars(): HasManyThrough
    {
        return $this->hasManyThrough(
            Car::class,
            CarModel::class,
            'k_manufacturer',
            'k_car_model',
            'k_manufacturer',
            'k_car_model'
        );
    }
}
