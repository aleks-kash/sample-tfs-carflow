<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Enables PostgreSQL pg_trgm extension and adds GIN trigram indexes for fast ILIKE search.
 */
return new class extends Migration
{
    /**
     * Runs the migration on PostgreSQL connections.
     *
     * @return void
     */
    public function up(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement('CREATE EXTENSION IF NOT EXISTS pg_trgm');
        DB::statement('CREATE INDEX IF NOT EXISTS manufacturers_text_name_trgm_idx ON manufacturers USING gin (text_name gin_trgm_ops)');
        DB::statement('CREATE INDEX IF NOT EXISTS dealers_text_name_trgm_idx ON dealers USING gin (text_name gin_trgm_ops)');
        DB::statement('CREATE INDEX IF NOT EXISTS car_models_text_name_trgm_idx ON car_models USING gin (text_name gin_trgm_ops)');
    }

    /**
     * Reverses the migration on PostgreSQL connections.
     *
     * @return void
     */
    public function down(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement('DROP INDEX IF EXISTS car_models_text_name_trgm_idx');
        DB::statement('DROP INDEX IF EXISTS dealers_text_name_trgm_idx');
        DB::statement('DROP INDEX IF EXISTS manufacturers_text_name_trgm_idx');
    }
};

