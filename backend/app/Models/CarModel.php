<?php

namespace App\Models;

use Database\Factories\CarModelFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Represents a vehicle model reference entity belonging to a manufacturer.
 *
 * @property int $k_car_model Primary identifier of the car model.
 * @property int $k_manufacturer Foreign key referencing the parent manufacturer.
 * @property string $text_name Model name (unique within its manufacturer).
 * @property \Illuminate\Support\Carbon|null $dtu_create UTC creation timestamp.
 * @property \Illuminate\Support\Carbon|null $dtu_update UTC last update timestamp.
 */
class CarModel extends BaseModel
{
    /** @use HasFactory<CarModelFactory> */
    use HasFactory;

    /**
     * Primary key column name.
     *
     * @var string
     */
    protected $primaryKey = 'k_car_model';

    /**
     * The attributes that are mass assignable:
     * - `k_manufacturer`: Foreign key referencing the parent manufacturer.
     * - `text_name`: Model name.
     *
     * @var list<string>
     */
    protected $fillable = [
        'k_manufacturer',
        'text_name',
    ];

    /**
     * Manufacturer that produces this model.
     *
     * @return BelongsTo<Manufacturer, $this>
     */
    public function manufacturer(): BelongsTo
    {
        return $this->belongsTo(Manufacturer::class, 'k_manufacturer', 'k_manufacturer');
    }

    /**
     * Individual cars of this model.
     *
     * @return HasMany<Car, $this>
     */
    public function cars(): HasMany
    {
        return $this->hasMany(Car::class, 'k_car_model', 'k_car_model');
    }
}
