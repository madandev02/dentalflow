<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(private readonly PaymentService $payments)
    {
        $this->authorizeResource(Payment::class, 'payment');
    }

    public function index(Request $request)
    {
        return PaymentResource::collection($this->payments->index($request->only(['search', 'sort', 'per_page'])));
    }

    public function store(PaymentRequest $request): PaymentResource
    {
        return new PaymentResource($this->payments->store($request->validated()));
    }

    public function show(Payment $payment): PaymentResource
    {
        return new PaymentResource($this->payments->show($payment));
    }

    public function update(PaymentRequest $request, Payment $payment): PaymentResource
    {
        return new PaymentResource($this->payments->update($payment, $request->validated()));
    }

    public function destroy(Payment $payment): JsonResponse
    {
        $this->payments->destroy($payment);

        return response()->json(status: 204);
    }
}
