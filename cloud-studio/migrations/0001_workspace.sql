-- Singleton reviewed aggregate workspace. No player identifiers, no event table.
CREATE TABLE IF NOT EXISTS founder_workspace (
 id INTEGER PRIMARY KEY CHECK (id = 1),
 revision INTEGER NOT NULL CHECK (revision >= 0 AND revision < 9007199254740991),
 payload TEXT NOT NULL CHECK (length(CAST(payload AS BLOB)) <= 65536),
 CHECK (json_valid(payload)),
 CHECK (json_extract(payload, '$.schema') IS 'lmw-admin-workspace-v1'),
 CHECK (json_type(payload, '$.revision') IS 'integer'),
 CHECK (json_extract(payload, '$.revision') IS revision)
) STRICT;
