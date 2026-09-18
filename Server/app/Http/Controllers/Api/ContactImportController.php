<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ImportContactRequest;
use App\Imports\ContactsImport;
use App\Models\ContactImport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ContactImportController extends Controller
{
    /**
     * Get import history
     */
    public function index(Request $request): JsonResponse
    {
        $imports = $request->user()
            ->contactImports()
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Import history retrieved successfully.',
            'data' => $imports,
        ]);
    }

    /**
     * Import contacts
     */
    public function store(
        ImportContactRequest $request
    ): JsonResponse {
        $file = $request->file('file');

        $importRecord = $request->user()
            ->contactImports()
            ->create([
                'file_name' => $file->getClientOriginalName(),
                'file_path' => $file->store('contact-imports'),
                'total_rows' => 0,
                'success_rows' => 0,
                'failed_rows' => 0,
            ]);

        $import = new ContactsImport();

        Excel::import(
            $import,
            $file
        );

        $importRecord->update([
            'total_rows' => $import->totalRows,
            'success_rows' => $import->successRows,
            'failed_rows' => $import->failedRows,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Contacts imported successfully.',
            'data' => [
                'import_id' => $importRecord->id,
                'file_name' => $importRecord->file_name,
                'total_rows' => $import->totalRows,
                'success_rows' => $import->successRows,
                'failed_rows' => $import->failedRows,
            ],
        ], 201);
    }

    /**
     * Get one import
     */
    public function show(
        Request $request,
        string $id
    ): JsonResponse {
        $import = $request->user()
            ->contactImports()
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Import retrieved successfully.',
            'data' => $import,
        ]);
    }

    /**
     * Delete import record
     */
    public function destroy(
        Request $request,
        string $id
    ): JsonResponse {
        $import = $request->user()
            ->contactImports()
            ->findOrFail($id);

        $import->delete();

        return response()->json([
            'success' => true,
            'message' => 'Import record deleted successfully.',
        ]);
    }
}