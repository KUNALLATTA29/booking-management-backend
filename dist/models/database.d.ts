import { Database as SqlJsDatabase } from 'sql.js';
export declare function initializeDatabase(): Promise<SqlJsDatabase>;
export declare function getDatabase(): SqlJsDatabase;
export declare function closeDatabase(): void;
export declare function resetDatabase(): Promise<SqlJsDatabase>;
//# sourceMappingURL=database.d.ts.map