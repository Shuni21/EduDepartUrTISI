"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RemoveUserPhotoUrl1740000000002 = void 0;
class RemoveUserPhotoUrl1740000000002 {
    name = 'RemoveUserPhotoUrl1740000000002';
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "photoUrl"`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "photoUrl" character varying`);
    }
}
exports.RemoveUserPhotoUrl1740000000002 = RemoveUserPhotoUrl1740000000002;
//# sourceMappingURL=1740000000002-RemoveUserPhotoUrl.js.map