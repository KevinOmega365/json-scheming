import S from 'fluent-json-schema'
import { strictObject } from '../../../../../src/js/cli/schema_module.js'

/** A shared subschema: exported from a subfolder of the schema directory, with a $id. */
export const fixtureHandler = strictObject()
    .id('#Fixture.Handler')
    .title('Fixture Handler')
    .prop('Size', S.integer())
