<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration creating the manufacturers table linked to countries.
 */
return new class extends Migration
{
    /**
     * Runs the migration to create the manufacturers table.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('manufacturers', function (Blueprint $o_table): void {
            $o_table->id('k_manufacturer');
            $o_table->foreignId('k_country')
                ->constrained('countries', 'k_country')
                ->restrictOnDelete();
            $o_table->string('text_name')->unique();
            $o_table->timestamp('dtu_create')->nullable();
            $o_table->timestamp('dtu_update')->nullable();
        });
    }

    /**
     * Reverses the migration by dropping the manufacturers table.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('manufacturers');
    }
};
