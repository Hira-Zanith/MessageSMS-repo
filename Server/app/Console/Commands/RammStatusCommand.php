<?php

namespace App\Console\Commands;

use App\Services\SMS\RammStatusService;
use Illuminate\Console\Command;
use Throwable;

class RammStatusCommand extends Command
{
    protected $signature = 'ramm:status';

    protected $description = 'Fetch and process SMS delivery statuses from RAMM';

    public function handle(RammStatusService $statusService): int
    {
        $this->info('Checking RAMM SMS delivery statuses...');

        try {
            $processed = $statusService->fetchAndProcess();

            $this->info(
                "Processed {$processed} RAMM status record(s)."
            );

            return self::SUCCESS;
        } catch (Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
    }
}

