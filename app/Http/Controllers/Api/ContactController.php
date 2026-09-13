<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
<<<<<<< HEAD
use App\Http\Requests\StoreContactRequest;
use App\Http\Requests\UpdateContactRequest;
use Illuminate\Http\JsonResponse;
=======
use App\Models\Contact;
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
use Illuminate\Http\Request;

class ContactController extends Controller
{
<<<<<<< HEAD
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

=======
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => Contact::latest()->get()
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'phone' => 'required|string|max:20|unique:contacts,phone',
        ]);

        $contact = Contact::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Contact created successfully',
            'data' => $contact
        ], 201);
    }

    public function show(Contact $contact)
    {
        return response()->json([
            'success' => true,
            'data' => $contact
        ]);
    }

    public function update(Request $request, Contact $contact)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'phone' => 'required|string|max:20|unique:contacts,phone,' . $contact->id,
            'is_active' => 'boolean',
        ]);

        $contact->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Contact updated successfully',
            'data' => $contact
        ]);
    }

    public function destroy(Contact $contact)
    {
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
        $contact->delete();

        return response()->json([
            'success' => true,
<<<<<<< HEAD
            'message' => 'Contact deleted successfully.',
=======
            'message' => 'Contact deleted successfully'
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
        ]);
    }
}