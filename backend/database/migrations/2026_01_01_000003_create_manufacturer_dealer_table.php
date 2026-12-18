<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration creating the manufacturer_dealer pivot table with Hungarian-prefixed keys.
 */
return new class extends Migration
{
    /**
     * Runs the migration to create the manufacturer_dealer pivot table.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('manufacturer_dealer', function (Blueprint $o_table): void {
            $o_table->foreignId('k_manufacturer')
                ->constrained('manufacturers', 'k_manufacturer')
                ->cascadeOnDelete();
            $o_table->foreignId('k_dealer')
                ->constrained('dealers', 'k_dealer')
                ->cascadeOnDelete();
            $o_table->primary(['k_manufacturer', 'k_dealer']);
        });
    }

    /**
     * Reverses the migration by dropping the manufacturer_dealer pivot table.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('manufacturer_dealer');
    }
};
