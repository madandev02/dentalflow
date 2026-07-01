<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Pagination\LengthAwarePaginator;

abstract class BaseCrudService
{
    protected string $modelClass;

    protected array $with = [];

    protected array $searchable = [];

    protected array $sortable = ['created_at'];

    protected string $defaultSort = '-created_at';

    public function index(array $filters = []): LengthAwarePaginator
    {
        $query = $this->modelClass::query()->with($this->with);
        $search = trim((string) ($filters['search'] ?? ''));

        if ($search !== '' && $this->searchable !== []) {
            $query->where(function ($builder) use ($search): void {
                foreach ($this->searchable as $column) {
                    $builder->orWhere($column, 'like', '%' . $search . '%');
                }
            });
        }

        $sort = (string) ($filters['sort'] ?? $this->defaultSort);
        $direction = str_starts_with($sort, '-') ? 'desc' : 'asc';
        $column = ltrim($sort, '-');

        if (! in_array($column, $this->sortable, true)) {
            $column = ltrim($this->defaultSort, '-');
            $direction = str_starts_with($this->defaultSort, '-') ? 'desc' : 'asc';
        }

        return $query->orderBy($column, $direction)->paginate((int) ($filters['per_page'] ?? 15))->withQueryString();
    }

    public function show(Model $model): Model
    {
        return $model->load($this->with);
    }

    public function store(array $data): Model
    {
        return $this->modelClass::create($data);
    }

    public function update(Model $model, array $data): Model
    {
        $model->update($data);

        return $model->refresh()->load($this->with);
    }

    public function destroy(Model $model): void
    {
        $model->delete();
    }
}