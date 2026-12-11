///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////// credentials type //

const credentials = strictObject()
    .id('#endpoint_ftp_delete_file.credentials')
    .title('Credentials')
    .prop('SshHostKey', S.string().required())
    .prop('Username', S.string().required())
    .prop('Password', S.string().required())

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'endpoint_ftp_delete_file',
    kind: 'FTP / Delete file',
    field: 'EndpointConfig',
    title: 'Endpoint FTP Delete File',
    description: 'FTP server connection config for deleting files',
    schema: strictObject()
        .prop('ServerURI', S.string().required())
        .prop('LocalPath', S.string().required())
        .prop('ExternalPath', S.string().required())
        .prop('Credentials', credentials)
        .required(),
})
