<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TreatmentRequest;
use App\Http\Resources\TreatmentResource;
use App\Models\Treatment;
use App\Services\TreatmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TreatmentController extends Controller
{
    public function __construct(private readonly TreatmentService $treatments)
    {
        $this->authorizeResource(Treatment::class, 'treatment');
    }

    public function index(Request $request)
    {
        return TreatmentResource::collection($this->treatments->index($request->only(['search', 'sort', 'per_page'])));
    }

    public function store(TreatmentRequest $request): TreatmentResource
    {
        return new TreatmentResource($this->treatments->store($request->validated()));
    }

    public function show(Treatment $treatment): TreatmentResource
    {
        return new TreatmentResource($this->treatments->show($treatment));
    }

    public function update(TreatmentRequest $request, Treatment $treatment): TreatmentResource
    {
        return new TreatmentResource($this->treatments->update($treatment, $request->validated()));
    }

    public function destroy(Treatment $treatment): JsonResponse
    {
        $this->treatments->destroy($treatment);

        return response()->json(status: 204);
    }
}