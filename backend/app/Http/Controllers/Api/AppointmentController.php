<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AppointmentRequest;
use App\Http\Resources\AppointmentResource;
use App\Models\Appointment;
use App\Services\AppointmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    public function __construct(private readonly AppointmentService $appointments)
    {
        $this->authorizeResource(Appointment::class, 'appointment');
    }

    public function index(Request $request)
    {
        return AppointmentResource::collection($this->appointments->index($request->only(['search', 'sort', 'per_page'])));
    }

    public function store(AppointmentRequest $request): AppointmentResource
    {
        return new AppointmentResource($this->appointments->store($request->validated()));
    }

    public function show(Appointment $appointment): AppointmentResource
    {
        return new AppointmentResource($this->appointments->show($appointment));
    }

    public function update(AppointmentRequest $request, Appointment $appointment): AppointmentResource
    {
        return new AppointmentResource($this->appointments->update($appointment, $request->validated()));
    }

    public function destroy(Appointment $appointment): JsonResponse
    {
        $this->appointments->destroy($appointment);

        return response()->json(status: 204);
    }
}