<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\MedicalRecordRequest;
use App\Http\Resources\MedicalRecordResource;
use App\Models\MedicalRecord;
use App\Services\MedicalRecordService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicalRecordController extends Controller
{
    public function __construct(private readonly MedicalRecordService $medicalRecords)
    {
        $this->authorizeResource(MedicalRecord::class, 'medical_record');
    }

    public function index(Request $request)
    {
        return MedicalRecordResource::collection($this->medicalRecords->index($request->only(['search', 'sort', 'per_page'])));
    }

    public function store(MedicalRecordRequest $request): MedicalRecordResource
    {
        return new MedicalRecordResource($this->medicalRecords->store($request->validated()));
    }

    public function show(MedicalRecord $medicalRecord): MedicalRecordResource
    {
        return new MedicalRecordResource($this->medicalRecords->show($medicalRecord));
    }

    public function update(MedicalRecordRequest $request, MedicalRecord $medicalRecord): MedicalRecordResource
    {
        return new MedicalRecordResource($this->medicalRecords->update($medicalRecord, $request->validated()));
    }

    public function destroy(MedicalRecord $medicalRecord): JsonResponse
    {
        $this->medicalRecords->destroy($medicalRecord);

        return response()->json(status: 204);
    }
}