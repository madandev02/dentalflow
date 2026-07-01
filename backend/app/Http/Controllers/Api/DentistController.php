<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DentistRequest;
use App\Http\Resources\DentistResource;
use App\Models\Dentist;
use App\Services\DentistService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DentistController extends Controller
{
    public function __construct(private readonly DentistService $dentists)
    {
        $this->authorizeResource(Dentist::class, 'dentist');
    }

    public function index(Request $request)
    {
        return DentistResource::collection($this->dentists->index($request->only(['search', 'sort', 'per_page'])));
    }

    public function store(DentistRequest $request): DentistResource
    {
        return new DentistResource($this->dentists->store($request->validated()));
    }

    public function show(Dentist $dentist): DentistResource
    {
        return new DentistResource($this->dentists->show($dentist));
    }

    public function update(DentistRequest $request, Dentist $dentist): DentistResource
    {
        return new DentistResource($this->dentists->update($dentist, $request->validated()));
    }

    public function destroy(Dentist $dentist): JsonResponse
    {
        $this->dentists->destroy($dentist);

        return response()->json(status: 204);
    }
}