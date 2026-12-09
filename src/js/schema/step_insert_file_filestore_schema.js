///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'

//////////////////////////////////////////////////// allow unused properties //

const ALLOW_UNUSED_PROPERTIES = false

//////////////////////////////////////////////////////// file to ignore type //

const ignoreFile = S.object()
    .additionalProperties(ALLOW_UNUSED_PROPERTIES)
    .id('#step_insert_file_filestore.file_to_ignore')
    .prop('FileName', S.string().required())

///////////////////////////////////////////////////////// mapping field type //

const mappingField = S.object()
    .additionalProperties(ALLOW_UNUSED_PROPERTIES)
    .id('#step_insert_file_filestore.mapping_field')
    .prop('FileNamePartIndex', S.integer().required())
    .prop('Field', S.string().required())

///////////////////////////////////////////////////////////////////// schema //

export const getStepInsertFileFilestoreSchema = () => {

    const schema = S.object()

        .additionalProperties(ALLOW_UNUSED_PROPERTIES)
        .id('step_insert_file_filestore')
        .title('Step Insert File Filestore')
        .description('Pipeline step configuration for filestore in')

        .prop('Directory', S.string().required())
        .prop('FileName', S.string().required())
        .prop('Table', S.string().required())
        .prop('AutoCreateTableView', S.boolean().required())
        .prop('FilesToIgnore', S.array().items(ignoreFile).required())
        .prop('SplitChar', S.string())
        .prop('MappingFields', S.array().items(mappingField))

    return schema
}

///////////////////////////////////////////////////////////////////////////////

export default getStepInsertFileFilestoreSchema
