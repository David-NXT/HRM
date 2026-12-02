using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HR.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ImplementHrClassDiagramMethods : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "processor_id",
                table: "profile_update_request",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "alert_job_log_id",
                table: "contract_alert",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "alert_job_log",
                columns: table => new
                {
                    log_id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    run_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    finished_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    result = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    contracts_checked = table.Column<int>(type: "integer", nullable: false),
                    alerts_created = table.Column<int>(type: "integer", nullable: false),
                    error_message = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_alert_job_log", x => x.log_id);
                });

            migrationBuilder.CreateTable(
                name: "hr_process",
                columns: table => new
                {
                    process_id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    process_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    employee_id = table.Column<Guid>(type: "uuid", nullable: true),
                    offboarding_record_id = table.Column<Guid>(type: "uuid", nullable: true),
                    start_date = table.Column<DateOnly>(type: "date", nullable: true),
                    department_id = table.Column<Guid>(type: "uuid", nullable: true),
                    position_id = table.Column<Guid>(type: "uuid", nullable: true),
                    draft_employee_json = table.Column<string>(type: "jsonb", nullable: true),
                    notes = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    require_manager_approval = table.Column<bool>(type: "boolean", nullable: false),
                    approval_round = table.Column<int>(type: "integer", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false, defaultValue: 1),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    completed_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_hr_process", x => x.process_id);
                    table.CheckConstraint("CK_hr_process_type", "(process_type = 'ONBOARDING' AND offboarding_record_id IS NULL) OR (process_type = 'OFFBOARDING' AND offboarding_record_id IS NOT NULL AND employee_id IS NOT NULL)");
                    table.ForeignKey(
                        name: "FK_hr_process_department_department_id",
                        column: x => x.department_id,
                        principalTable: "department",
                        principalColumn: "department_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_hr_process_employee_employee_id",
                        column: x => x.employee_id,
                        principalTable: "employee",
                        principalColumn: "employee_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_hr_process_offboarding_record_offboarding_record_id",
                        column: x => x.offboarding_record_id,
                        principalTable: "offboarding_record",
                        principalColumn: "offboarding_record_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_hr_process_position_position_id",
                        column: x => x.position_id,
                        principalTable: "position",
                        principalColumn: "position_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "profile_update_item",
                columns: table => new
                {
                    item_id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    profile_update_request_id = table.Column<Guid>(type: "uuid", nullable: false),
                    field_name = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    old_value = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    new_value = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_profile_update_item", x => x.item_id);
                    table.ForeignKey(
                        name: "FK_profile_update_item_profile_update_request_profile_update_r~",
                        column: x => x.profile_update_request_id,
                        principalTable: "profile_update_request",
                        principalColumn: "profile_update_request_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "request_history",
                columns: table => new
                {
                    history_id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    profile_update_request_id = table.Column<Guid>(type: "uuid", nullable: false),
                    actor_id = table.Column<Guid>(type: "uuid", nullable: false),
                    from_status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    to_status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    changed_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_request_history", x => x.history_id);
                    table.ForeignKey(
                        name: "FK_request_history_employee_actor_id",
                        column: x => x.actor_id,
                        principalTable: "employee",
                        principalColumn: "employee_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_request_history_profile_update_request_profile_update_reque~",
                        column: x => x.profile_update_request_id,
                        principalTable: "profile_update_request",
                        principalColumn: "profile_update_request_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "manager_approval",
                columns: table => new
                {
                    approval_id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    process_id = table.Column<Guid>(type: "uuid", nullable: false),
                    manager_id = table.Column<Guid>(type: "uuid", nullable: false),
                    round = table.Column<int>(type: "integer", nullable: false),
                    decision = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    comment = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    decided_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_manager_approval", x => x.approval_id);
                    table.ForeignKey(
                        name: "FK_manager_approval_employee_manager_id",
                        column: x => x.manager_id,
                        principalTable: "employee",
                        principalColumn: "employee_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_manager_approval_hr_process_process_id",
                        column: x => x.process_id,
                        principalTable: "hr_process",
                        principalColumn: "process_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "process_checklist_item",
                columns: table => new
                {
                    item_id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    process_id = table.Column<Guid>(type: "uuid", nullable: false),
                    title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    is_required = table.Column<bool>(type: "boolean", nullable: false),
                    is_completed = table.Column<bool>(type: "boolean", nullable: false),
                    completed_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    completion_note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_process_checklist_item", x => x.item_id);
                    table.ForeignKey(
                        name: "FK_process_checklist_item_hr_process_process_id",
                        column: x => x.process_id,
                        principalTable: "hr_process",
                        principalColumn: "process_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_profile_update_request_processor_id",
                table: "profile_update_request",
                column: "processor_id");

            migrationBuilder.CreateIndex(
                name: "IX_contract_alert_alert_job_log_id",
                table: "contract_alert",
                column: "alert_job_log_id");

            migrationBuilder.CreateIndex(
                name: "IX_alert_job_log_run_at",
                table: "alert_job_log",
                column: "run_at");

            migrationBuilder.CreateIndex(
                name: "IX_hr_process_department_id",
                table: "hr_process",
                column: "department_id");

            migrationBuilder.CreateIndex(
                name: "IX_hr_process_employee_id",
                table: "hr_process",
                column: "employee_id");

            migrationBuilder.CreateIndex(
                name: "IX_hr_process_offboarding_record_id",
                table: "hr_process",
                column: "offboarding_record_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_hr_process_position_id",
                table: "hr_process",
                column: "position_id");

            migrationBuilder.CreateIndex(
                name: "IX_hr_process_status_created_at",
                table: "hr_process",
                columns: new[] { "status", "created_at" });

            migrationBuilder.CreateIndex(
                name: "IX_manager_approval_manager_id",
                table: "manager_approval",
                column: "manager_id");

            migrationBuilder.CreateIndex(
                name: "IX_manager_approval_process_id_round",
                table: "manager_approval",
                columns: new[] { "process_id", "round" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_process_checklist_item_process_id_sort_order",
                table: "process_checklist_item",
                columns: new[] { "process_id", "sort_order" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_profile_update_item_profile_update_request_id_field_name",
                table: "profile_update_item",
                columns: new[] { "profile_update_request_id", "field_name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_request_history_actor_id",
                table: "request_history",
                column: "actor_id");

            migrationBuilder.CreateIndex(
                name: "IX_request_history_profile_update_request_id_changed_at",
                table: "request_history",
                columns: new[] { "profile_update_request_id", "changed_at" });

            migrationBuilder.AddForeignKey(
                name: "FK_contract_alert_alert_job_log_alert_job_log_id",
                table: "contract_alert",
                column: "alert_job_log_id",
                principalTable: "alert_job_log",
                principalColumn: "log_id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_profile_update_request_employee_processor_id",
                table: "profile_update_request",
                column: "processor_id",
                principalTable: "employee",
                principalColumn: "employee_id",
                onDelete: ReferentialAction.Restrict);

            // Liên kết hồ sơ nghỉ việc hiện có mà không yêu cầu xác nhận Manager hồi tố.
            migrationBuilder.Sql("""
                INSERT INTO hr_process
                    (process_id, process_type, status, employee_id, offboarding_record_id,
                     require_manager_approval, approval_round, created_at, updated_at, completed_at, version)
                SELECT gen_random_uuid(), 'OFFBOARDING', status, employee_id, offboarding_record_id,
                       FALSE, 0, created_at, updated_at, completed_at, 1
                FROM offboarding_record;

                UPDATE profile_update_request SET status = 'NEED_MORE_INFO' WHERE status = 'NEED_INFO';
                UPDATE contract_alert SET status = 'PROCESSING' WHERE status = 'IN_PROGRESS';
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE profile_update_request SET status = 'NEED_INFO' WHERE status = 'NEED_MORE_INFO';
                UPDATE contract_alert SET status = 'IN_PROGRESS' WHERE status = 'PROCESSING';
                """);
            migrationBuilder.DropForeignKey(
                name: "FK_contract_alert_alert_job_log_alert_job_log_id",
                table: "contract_alert");

            migrationBuilder.DropForeignKey(
                name: "FK_profile_update_request_employee_processor_id",
                table: "profile_update_request");

            migrationBuilder.DropTable(
                name: "alert_job_log");

            migrationBuilder.DropTable(
                name: "manager_approval");

            migrationBuilder.DropTable(
                name: "process_checklist_item");

            migrationBuilder.DropTable(
                name: "profile_update_item");

            migrationBuilder.DropTable(
                name: "request_history");

            migrationBuilder.DropTable(
                name: "hr_process");

            migrationBuilder.DropIndex(
                name: "IX_profile_update_request_processor_id",
                table: "profile_update_request");

            migrationBuilder.DropIndex(
                name: "IX_contract_alert_alert_job_log_id",
                table: "contract_alert");

            migrationBuilder.DropColumn(
                name: "processor_id",
                table: "profile_update_request");

            migrationBuilder.DropColumn(
                name: "alert_job_log_id",
                table: "contract_alert");
        }
    }
}
