# Diagrama ER: Laboratorio Clínico (PostgreSQL 18, 15 tablas)

Implementadas al turno 2: `roles`, `permissions`, `role_permissions`, `sample_statuses` y `users`.
Las otras 10 son el diseño del plan de actividades.

```mermaid
erDiagram
    roles ||--o{ role_permissions : tiene
    permissions ||--o{ role_permissions : asignado
    roles ||--o{ users : clasifica
    patients ||--o{ orders : solicita
    users ||--o{ orders : crea
    orders ||--|{ order_items : contiene
    exams ||--o{ order_items : pedido
    exam_categories ||--o{ exams : agrupa
    sample_types ||--o{ exams : requiere
    exams ||--o{ exam_parameters : define
    orders ||--o{ samples : genera
    sample_types ||--o{ samples : tipo
    sample_statuses ||--o{ samples : estado
    users |o--o{ samples : recibe
    samples ||--o{ results : produce
    order_items ||--o{ results : responde
    exam_parameters ||--o{ results : mide
    users ||--o{ results : carga
    users |o--o{ results : valida
    orders ||--o{ reports : informa
    users ||--o{ reports : genera
    users |o--o{ reports : entrega

    roles {
        uuid id PK
        varchar code UK
        varchar name
        varchar description
    }
    permissions {
        uuid id PK
        varchar code UK
        varchar module
        varchar description
    }
    role_permissions {
        uuid role_id PK, FK
        uuid permission_id PK, FK
    }
    sample_statuses {
        uuid id PK
        varchar code UK
        varchar label
        int sort_order
        boolean is_terminal
    }
    users {
        uuid id PK
        varchar username UK
        varchar email UK
        varchar password
        varchar full_name
        uuid role_id FK
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    patients {
        uuid id PK
        varchar cedula UK
        varchar first_name
        varchar last_name
        date birth_date
        varchar sex
        varchar phone
        varchar email
        varchar address
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    sample_types {
        uuid id PK
        varchar code UK
        varchar name
        varchar description
        boolean is_active
    }
    exam_categories {
        uuid id PK
        varchar code UK
        varchar name
        varchar description
        boolean is_active
    }
    exams {
        uuid id PK
        varchar code UK
        varchar name
        uuid category_id FK
        uuid sample_type_id FK
        decimal price
        int turnaround_hours
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    exam_parameters {
        uuid id PK
        uuid exam_id FK
        varchar name
        varchar unit
        decimal ref_min
        decimal ref_max
        varchar ref_text
        int sort_order
    }
    orders {
        uuid id PK
        varchar order_number UK
        uuid patient_id FK
        uuid created_by_user_id FK
        varchar priority
        text clinical_notes
        varchar order_status
        timestamp created_at
        timestamp updated_at
    }
    order_items {
        uuid id PK
        uuid order_id FK
        uuid exam_id FK
        decimal unit_price
        varchar item_status
    }
    samples {
        uuid id PK
        varchar sample_code UK
        uuid order_id FK
        uuid sample_type_id FK
        uuid status_id FK
        uuid received_by_user_id FK
        varchar rejection_reason
        timestamp created_at
        timestamp updated_at
    }
    results {
        uuid id PK
        uuid sample_id FK
        uuid order_item_id FK
        uuid parameter_id FK
        varchar value
        varchar unit
        boolean is_out_of_range
        uuid loaded_by_user_id FK
        uuid validated_by_user_id FK
        varchar review_status
        text review_notes
        timestamp validated_at
        timestamp created_at
        timestamp updated_at
    }
    reports {
        uuid id PK
        varchar report_number UK
        uuid order_id FK
        uuid generated_by_user_id FK
        uuid delivered_by_user_id FK
        timestamp generated_at
        timestamp delivered_at
        varchar delivered_to
        varchar status
        timestamp created_at
        timestamp updated_at
    }
```
