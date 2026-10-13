<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCampaignRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }   

    public function rules(): array
    {
        return [
            'name'                 => ['required', 'string', 'max:255'],
            'message'              => ['required', 'string'],
            'contact_ids'          => ['required_without:contact_import_ids', 'nullable', 'array'],
            'contact_ids.*'        => ['integer', 'distinct'],
            'contact_import_ids'   => ['required_without:contact_ids', 'nullable', 'array'],
            'contact_import_ids.*' => ['integer', 'distinct'],
            'scheduled_at'         => ['nullable', 'date', 'after:now'],
        ];
    }

    public function store(StoreCampaignRequest $request): JsonResponse
    {
        $user = $request->user();
        $importIds = $request->validated('import_id');

        // Security: imports ត្រូវជារបស់ user នេះ
        $imports = $user->contact_imports()
            ->whereIn('id', $importIds)
            ->get();

        if ($imports->count() !== count($importIds)) {
            return response()->json([
                'success' => false,
                'message' => 'One or more contact imports do not belong to you.',
            ], 403);
        }

        // យក contacts ទាំងអស់ដែលមកពី imports ទាំងនោះ
        $contacts = $user->contacts()
            ->whereIn('contact_import_id', $importIds)
            ->get();

        if ($contacts->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Selected imports have no contacts.',
            ], 422);
        }

        $campaign = DB::transaction(function () use ($request, $user, $contacts, $imports, $importIds) {
            $campaign = $user->campaigns()->create([
                'name' => $request->validated('name'),
                'message' => $request->validated('message'),
                'status' => $request->filled('scheduled_at') ? 'scheduled' : 'draft',
                'scheduled_at' => $request->validated('scheduled_at'),
                'contact_import_ids' => $importIds,
                'total_contacts' => $contacts->count(),
                'total_imported_contacts' => $imports->count(),
            ]);

            $campaign->contacts()->attach($contacts->pluck('id'));

            return $campaign;
        });

        return response()->json([
            'success' => true,
            'message' => 'Campaign created successfully.',
            'data' => $campaign->load('contacts'),
        ], 201);
    }
}