-- Industry selected on intake forms (vertical id or 'other'). Nullable: older rows and non-access forms.
ALTER TABLE intake ADD COLUMN industry TEXT;
