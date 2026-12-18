<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration creating the countries and cities reference tables with Hungarian-prefixed columns.
 */
return new class extends Migration
{
    /**
     * Runs the migration to create the countries and cities tables.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('countries', function (Blueprint $o_table): void {
            $o_table->id('k_country');
            $o_table->string('text_name')->unique();
            $o_table->string('s_code', 8)->unique();
            $o_table->timestamp('dtu_create')->nullable();
            $o_table->timestamp('dtu_update')->nullable();
        });

        Schema::create('cities', function (Blueprint $o_table): void {
            $o_table->id('k_city');
            $o_table->foreignId('k_country')
                ->constrained('countries', 'k_country')
                ->restrictOnDelete();
            $o_table->string('text_name');
            $o_table->timestamp('dtu_create')->nullable();
            $o_table->timestamp('dtu_update')->nullable();
            $o_table->unique(['k_country', 'text_name']);
        });
    }

    /**
     * Reverses the migration by dropping the cities and countries tables.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('cities');
        Schema::dropIfExists('countries');
    }
};

