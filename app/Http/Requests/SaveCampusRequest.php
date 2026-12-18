<?php

namespace App\Http\Requests;

use App\Models\CampusObject;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCampusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // the route is only open to signed-in accounts (login_auth)
    }

    public function rules(): array
    {
        $position = ['numeric', 'between:-2000,2000'];
        $size = ['nullable', 'numeric', 'between:0.1,500'];
        $color = ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'];

        return [
            'objects' => ['present', 'array', 'max:200'],
            'objects.*.id' => ['required', 'string', 'max:36', 'regex:/^[A-Za-z0-9-]+$/'],
            'objects.*.type' => ['required', Rule::in(CampusObject::TYPES)],
            'objects.*.preset' => ['required', 'string', 'max:40', 'regex:/^[a-z_]+$/'],
            'objects.*.name' => ['nullable', 'string', 'max:120'],
            'objects.*.x' => ['required', ...$position],
            'objects.*.z' => ['required', ...$position],
            'objects.*.rotation' => ['nullable', 'numeric', 'between:-360,360'],
            'objects.*.width' => $size,
            'objects.*.depth' => $size,
            'objects.*.height' => $size,
            'objects.*.color' => $color,
            'objects.*.roof_color' => $color,
            'objects.*.points' => ['nullable', 'required_if:objects.*.type,road', 'array', 'min:2', 'max:200'],
            'objects.*.points.*' => ['array', 'size:2'],
            'objects.*.points.*.*' => ['required', ...$position],
            'objects.*.curve' => ['nullable', 'numeric', 'between:0,100'],
            'objects.*.move' => ['nullable', Rule::in(['still', 'wander', 'road'])],
            'objects.*.roam' => ['nullable', 'numeric', 'between:1,500'],
            'deleted' => ['present', 'array', 'max:1000'],
            'deleted.*' => ['string', 'max:36'],
        ];
    }
}
