///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_assign_actions',
    kind: 'Assign Actions',
    field: 'StepConfig',
    title: 'Step Assign Actions',
    description: 'Pipeline step configuration for assigning actions from a staging table',
    schema: strictObject()
        .prop('TableMappingRef', S.string().required())
        .prop('StagingTable', S.string().required())
        .prop('DestinationTable', S.string().required()),
})
