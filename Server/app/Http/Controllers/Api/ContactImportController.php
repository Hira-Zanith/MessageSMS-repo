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
            ->withCount('contacts')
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
    public function store(ImportContactRequest $request): JsonResponse
    {
        $file = $request->file('file');

        $import = $request->user()->contactImports()->create([
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $file->store('imports'),
        ]);

        $importer = new ContactsImport($import->id);

        Excel::import($importer, $file);

        $import->update([
            'total_rows'   => $importer->totalRows,
            'success_rows' => $importer->successRows,
            'failed_rows'  => $importer->failedRows,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Import completed.',
            'data'    => $import->fresh()->loadCount('contacts'),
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