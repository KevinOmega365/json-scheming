///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_commit_actions',
    kind: 'Commit Actions',
    field: 'StepConfig',
    title: 'Step Commit Actions',
    description: 'Pipeline step configuration for committing actions to a destination table',
    schema: strictObject()
        .prop('TableMappingRef', S.string().required())
        .prop('StagingTable', S.string().required())
        .prop('DestinationTable', S.string().required())
        .prop('Debug', S.boolean().required()),
})
