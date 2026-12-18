<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Base abstract Eloquent model defining shared Hungarian timestamp columns.
 *
 * @property \Illuminate\Support\Carbon|null $dtu_create UTC creation timestamp.
 * @property \Illuminate\Support\Carbon|null $dtu_update UTC last update timestamp.
 */
abstract class BaseModel extends Model
{
    /**
     * Custom creation timestamp column name.
     *
     * @var string
     */
    public const CREATED_AT = 'dtu_create';

    /**
     * Custom update timestamp column name.
     *
     * @var string
     */
    public const UPDATED_AT = 'dtu_update';
}
