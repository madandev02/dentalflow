<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PatientRequest;
use App\Http\Resources\PatientResource;
use App\Models\Patient;
use App\Services\PatientService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    public function __construct(private readonly PatientService $patients)
    {
        $this->authorizeResource(Patient::class, 'patient');
    }

    public function index(Request $request)
    {
        return PatientResource::collection($this->patients->index($request->only(['search', 'sort', 'per_page'])));
    }

    public function store(PatientRequest $request): PatientResource
    {
        return new PatientResource($this->patients->store($request->validated()));
    }

    public function show(Patient $patient): PatientResource
    {
        return new PatientResource($this->patients->show($patient));
    }

    public function update(PatientRequest $request, Patient $patient): PatientResource
    {
        return new PatientResource($this->patients->update($patient, $request->validated()));
    }

    public function destroy(Patient $patient): JsonResponse
    {
        $this->patients->destroy($patient);

        return response()->json(status: 204);
    }
}