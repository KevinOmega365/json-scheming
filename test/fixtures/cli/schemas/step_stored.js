import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../../../../src/js/cli/schema_module.js'
import { fixtureHandler } from './handlers/handler_types.js'

export default schemaModule({
    id: 'step_stored',
    kind: 'Stored',
    field: 'StepConfig',
    title: 'Stored',
    description: 'Fixture schema module',
    schema: strictObject()
        .prop('Procedure', S.string().required())
        .prop('OldProcedure', S.string().description('The procedure, as older configs name it').deprecated())
        .prop('Handler', S.oneOf([fixtureHandler])),
})
