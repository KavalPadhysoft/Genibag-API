CREATE OR ALTER PROCEDURE dbo.SP_JobOpenings_Save
    @Id BIGINT = 0,
    @ClientCompany_Id BIGINT,
    @Job_Title NVARCHAR(250) = N'',
    @Department NVARCHAR(200) = NULL,
    @No_Of_Vacancies INT,
    @Full_fill_no INT = NULL,
    @Job_Location NVARCHAR(250) = NULL,
    @Work_Mode NVARCHAR(50) = NULL,
    @Employment_Type NVARCHAR(50) = NULL,
    @Experience_Min DECIMAL(18,2) = NULL,
    @Experience_Max DECIMAL(18,2) = NULL,
    @Salary_Min_LPA DECIMAL(18,2) = NULL,
    @Salary_Max_LPA DECIMAL(18,2) = NULL,
    @Qualification NVARCHAR(250) = NULL,
    @Required_Skills_Id BIGINT = NULL,
    @Required_Sub_Skills_Id NVARCHAR(MAX) = NULL,
    @Job_Description NVARCHAR(MAX) = NULL,
    @Job_Description_File VARBINARY(MAX) = NULL,
    @Job_Description_Content_Type VARCHAR(MAX) = NULL,
    @Job_Description_File_Name VARCHAR(MAX) = NULL,
    @Remove_Job_Description_File BIT = 0,
    @Opening_Date DATETIME = NULL,
    @Closing_Date DATETIME = NULL,
    @Priority NVARCHAR(50) = NULL,
    @Status NVARCHAR(50) = NULL,
    @Remarks NVARCHAR(MAX) = NULL,
    @Is_Active BIT = 1,
    @Operated_By BIGINT = 0,
    @Action VARCHAR(20) = 'INSERT',
    @response VARCHAR(2000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    SET @Job_Title = LTRIM(RTRIM(ISNULL(@Job_Title, N'')));
    SET @Department = NULLIF(LTRIM(RTRIM(ISNULL(@Department, N''))), N'');
    SET @Qualification = NULLIF(LTRIM(RTRIM(ISNULL(@Qualification, N''))), N'');
    SET @Required_Sub_Skills_Id = NULLIF(LTRIM(RTRIM(ISNULL(@Required_Sub_Skills_Id, N''))), N'');

    IF @ClientCompany_Id <= 0 OR NOT EXISTS (SELECT 1 FROM dbo.ClientCompanies WHERE Id = @ClientCompany_Id AND ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0)
    BEGIN
        SET @response = 'E|Please select a valid client company.|0';
        RETURN;
    END;

    IF @Required_Skills_Id IS NULL OR NOT EXISTS (SELECT 1 FROM dbo.Key_Skills WHERE Id = @Required_Skills_Id AND ISNULL(Parent_Id, 0) = 0 AND ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0)
    BEGIN
        SET @response = 'E|Please select a valid key skill.|0';
        RETURN;
    END;

    IF @Required_Sub_Skills_Id IS NULL OR EXISTS
    (
        SELECT 1
        FROM STRING_SPLIT(@Required_Sub_Skills_Id, ',') S
        WHERE TRY_CONVERT(BIGINT, LTRIM(RTRIM(S.value))) IS NULL
           OR NOT EXISTS
           (
                SELECT 1
                FROM dbo.Key_Skills KS
                WHERE KS.Id = TRY_CONVERT(BIGINT, LTRIM(RTRIM(S.value)))
                  AND KS.Parent_Id = @Required_Skills_Id
                  AND ISNULL(KS.IsActive, 1) = 1
                  AND ISNULL(KS.IsDeleted, 0) = 0
           )
    )
    BEGIN
        SET @response = 'E|Please select valid sub skills for the selected key skill.|0';
        RETURN;
    END;

    IF ISNULL(@Full_fill_no, 0) < 0 OR ISNULL(@Full_fill_no, 0) > @No_Of_Vacancies
    BEGIN
        SET @response = 'E|Fulfilled vacancies cannot exceed number of vacancies.|0';
        RETURN;
    END;

    IF ISNULL(@Id, 0) = 0 OR UPPER(ISNULL(@Action, '')) = 'INSERT'
    BEGIN
        INSERT INTO dbo.JobOpenings
        (
            ClientCompany_Id, Job_Title, Department, No_Of_Vacancies, Full_fill_no,
            Job_Location, Work_Mode, Employment_Type, Experience_Min, Experience_Max,
            Salary_Min_LPA, Salary_Max_LPA, Qualification, Required_Skills_Id,
            Required_Sub_Skills_Id, Job_Description, Job_Description_File,
            Job_Description_Content_Type, Job_Description_File_Name, Opening_Date,
            Closing_Date, Priority, Status, Remarks, IsActive, IsDeleted,
            CreatedBy, CreatedDate
        )
        VALUES
        (
            @ClientCompany_Id, @Job_Title, @Department, @No_Of_Vacancies, ISNULL(@Full_fill_no, 0),
            @Job_Location, @Work_Mode, @Employment_Type, @Experience_Min, @Experience_Max,
            @Salary_Min_LPA, @Salary_Max_LPA, @Qualification, @Required_Skills_Id,
            @Required_Sub_Skills_Id, @Job_Description, @Job_Description_File,
            @Job_Description_Content_Type, @Job_Description_File_Name, @Opening_Date,
            @Closing_Date, @Priority, @Status, @Remarks, ISNULL(@Is_Active, 1), 0,
            @Operated_By, GETDATE()
        );

        SET @Id = SCOPE_IDENTITY();
        SET @response = 'S|Job opening created successfully.|' + CAST(@Id AS VARCHAR(20));
        RETURN;
    END;

    UPDATE dbo.JobOpenings
    SET
        ClientCompany_Id = @ClientCompany_Id,
        Job_Title = @Job_Title,
        Department = @Department,
        No_Of_Vacancies = @No_Of_Vacancies,
        Full_fill_no = ISNULL(@Full_fill_no, 0),
        Job_Location = @Job_Location,
        Work_Mode = @Work_Mode,
        Employment_Type = @Employment_Type,
        Experience_Min = @Experience_Min,
        Experience_Max = @Experience_Max,
        Salary_Min_LPA = @Salary_Min_LPA,
        Salary_Max_LPA = @Salary_Max_LPA,
        Qualification = @Qualification,
        Required_Skills_Id = @Required_Skills_Id,
        Required_Sub_Skills_Id = @Required_Sub_Skills_Id,
        Job_Description = @Job_Description,
        Job_Description_File = CASE WHEN @Remove_Job_Description_File = 1 THEN NULL ELSE COALESCE(@Job_Description_File, Job_Description_File) END,
        Job_Description_Content_Type = CASE WHEN @Remove_Job_Description_File = 1 THEN NULL ELSE COALESCE(@Job_Description_Content_Type, Job_Description_Content_Type) END,
        Job_Description_File_Name = CASE WHEN @Remove_Job_Description_File = 1 THEN NULL ELSE COALESCE(@Job_Description_File_Name, Job_Description_File_Name) END,
        Opening_Date = @Opening_Date,
        Closing_Date = @Closing_Date,
        Priority = @Priority,
        Status = @Status,
        Remarks = @Remarks,
        IsActive = ISNULL(@Is_Active, 1),
        LastModifiedBy = @Operated_By,
        LastModifiedDate = GETDATE()
    WHERE Id = @Id
      AND ISNULL(IsDeleted, 0) = 0;

    IF @@ROWCOUNT = 0
    BEGIN
        SET @response = 'E|Job opening not found.|0';
        RETURN;
    END;

    SET @response = 'S|Job opening updated successfully.|' + CAST(@Id AS VARCHAR(20));
END;
