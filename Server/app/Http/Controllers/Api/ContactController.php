<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContactRequest;
use App\Http\Requests\UpdateContactRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    /**
     * Get all contacts
     */
    public function index(Request $request): JsonResponse
    {
        $contacts = $request->user()
            ->contacts()
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Contacts retrieved successfully.',
            'data' => $contacts,
        ]);
    }

    /**
     * Create contact
     */
    public function store(StoreContactRequest $request): JsonResponse
    {
        $contact = $request->user()
            ->contacts()
            ->create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Contact created successfully.',
            'data' => $contact,
        ], 201);
    }

    /**
     * Get one contact
     */
    public function show(
        Request $request,
        string $id
    ): JsonResponse {
        $contact = $request->user()
            ->contacts()
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Contact retrieved successfully.',
            'data' => $contact,
        ]);
    }

    /**
     * Update contact
     */
    public function update(
        UpdateContactRequest $request,
        string $id
    ): JsonResponse {
        $contact = $request->user()
            ->contacts()
            ->findOrFail($id);

        $contact->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Contact updated successfully.',
            'data' => $contact->fresh(),
        ]);
    }

    /**
     * Delete contact
     */
    public function destroy(
        Request $request,
        string $id
    ): JsonResponse {
        $contact = $request->user()
            ->contacts()
            ->findOrFail($id);

        $contact->delete();

        return response()->json([
            'success' => true,
            'message' => 'Contact deleted successfully.',
        ]);
    }
}
