-- Create allow/block list table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'tbl_allowblock_list')
BEGIN
    CREATE TABLE tbl_allowblock_list (
        id INT IDENTITY(1,1) PRIMARY KEY,
        list_type VARCHAR(10) NOT NULL CHECK (list_type IN ('allow', 'block')),
        entry_type VARCHAR(20) NOT NULL CHECK (entry_type IN ('hostname', 'ip', 'process', 'username')),
        value NVARCHAR(500) NOT NULL,
        reason NVARCHAR(1000) NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        created_by NVARCHAR(100) NOT NULL,
        CONSTRAINT UQ_allowblock_entry UNIQUE (list_type, entry_type, value)
    );

    CREATE INDEX IX_allowblock_list_type ON tbl_allowblock_list(list_type, entry_type);
    CREATE INDEX IX_allowblock_value ON tbl_allowblock_list(value);
END
GO
