<?php

namespace App\Services;

use App\Models\Payment;

class PaymentService extends BaseCrudService
{
    protected string $modelClass = Payment::class;

    protected array $with = ['patient', 'appointment', 'treatment'];

    protected array $searchable = ['payment_method', 'reference', 'status', 'notes'];

    protected array $sortable = ['paid_at', 'amount', 'status', 'created_at'];
}
