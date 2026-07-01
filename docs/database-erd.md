# DentalFlow ERD

```mermaid
erDiagram
    USERS ||--o| DENTISTS : profiles
    PATIENTS ||--o{ APPOINTMENTS : schedules
    DENTISTS ||--o{ APPOINTMENTS : handles
    PATIENTS ||--o{ TREATMENTS : receives
    DENTISTS ||--o{ TREATMENTS : performs
    PATIENTS ||--o{ MEDICAL_RECORDS : has
    APPOINTMENTS ||--o{ MEDICAL_RECORDS : references
    TREATMENTS ||--o{ MEDICAL_RECORDS : evolves

    USERS {
        bigint id
        string name
        string email
        string role
        string phone
    }

    PATIENTS {
        bigint id
        string name
        string email
        string document_id
        string status
    }

    DENTISTS {
        bigint id
        bigint user_id
        string name
        string specialty
        string license_number
        boolean active
    }

    APPOINTMENTS {
        bigint id
        bigint patient_id
        bigint dentist_id
        bigint treatment_id
        timestamp scheduled_at
        string status
    }

    TREATMENTS {
        bigint id
        bigint patient_id
        bigint dentist_id
        string name
        string status
        decimal estimated_cost
    }

    MEDICAL_RECORDS {
        bigint id
        bigint patient_id
        bigint appointment_id
        bigint treatment_id
        bigint dentist_id
        timestamp recorded_at
    }
```
