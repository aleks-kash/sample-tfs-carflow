<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration creating the car_models and cars tables with normalized foreign keys.
 */
return new class extends Migration
{
    /**
     * Runs the migration to create the car_models and cars tables.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('car_models', function (Blueprint $o_table): void {
            $o_table->id('k_car_model');
            $o_table->foreignId('k_manufacturer')
                ->constrained('manufacturers', 'k_manufacturer')
                ->restrictOnDelete();
            $o_table->string('text_name');
            $o_table->timestamp('dtu_create')->nullable();
            $o_table->timestamp('dtu_update')->nullable();
            $o_table->unique(['k_manufacturer', 'text_name']);
        });

        Schema::create('cars', function (Blueprint $o_table): void {
            $o_table->id('k_car');
            $o_table->foreignId('k_car_model')
                ->constrained('car_models', 'k_car_model')
                ->restrictOnDelete();
            $o_table->foreignId('k_dealer')
                ->nullable()
                ->constrained('dealers', 'k_dealer')
                ->nullOnDelete();
            $o_table->unsignedTinyInteger('id_size')->index();
            $o_table->unsignedTinyInteger('id_color')->index();
            $o_table->unsignedTinyInteger('id_fuel')->index();
            $o_table->unsignedSmallInteger('i_year')->index();
            $o_table->decimal('m_price', 12, 2)->index();
            $o_table->timestamp('dtu_create')->nullable();
            $o_table->timestamp('dtu_update')->nullable();
        });
    }

    /**
     * Reverses the migration by dropping the cars and car_models tables.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('cars');
        Schema::dropIfExists('car_models');
    }
};
