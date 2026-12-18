<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration creating the dealers table linked to cities.
 */
return new class extends Migration
{
    /**
     * Runs the migration to create the dealers table.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('dealers', function (Blueprint $o_table): void {
            $o_table->id('k_dealer');
            $o_table->foreignId('k_city')
                ->constrained('cities', 'k_city')
                ->restrictOnDelete();
            $o_table->string('text_name');
            $o_table->unsignedInteger('i_employees')->default(0)->index();
            $o_table->timestamp('dtu_create')->nullable();
            $o_table->timestamp('dtu_update')->nullable();
        });
    }

    /**
     * Reverses the migration by dropping the dealers table.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('dealers');
    }
};
