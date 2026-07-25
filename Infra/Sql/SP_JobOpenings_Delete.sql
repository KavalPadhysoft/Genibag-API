CREATE OR ALTER PROCEDURE dbo.SP_JobOpenings_Delete
    @Id BIGINT,
    @Operated_By BIGINT = 0,
    @response VARCHAR(2000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.JobOpenings
    SET
        IsDeleted = 1,
        LastModifiedBy = @Operated_By,
        LastModifiedDate = GETDATE()
    WHERE Id = @Id
      AND ISNULL(IsDeleted, 0) = 0;

    IF @@ROWCOUNT = 0
    BEGIN
        SET @response = 'E|Job opening not found.|0';
        RETURN;
    END;

    SET @response = 'S|Job opening deleted successfully.|' + CAST(@Id AS VARCHAR(20));
END;
