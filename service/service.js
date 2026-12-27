"use strict";
/* Home TV: runs inside the TV (TizenBrew, Node.js 4, ES5 only).
 * Opens one outgoing, encrypted connection to the relay and carries out the commands it gets
 * through the TV's own remote-control interface. No secret is kept in this file. */
(function () {
    var RELAY = 'wss://home-tv-relay.yessa5336.workers.dev';
    var NAME = 'Home TV', STATUS_PORT = 8095;
    var STATE_FILE = '/home/owner/share/homeTv.json';
    var CA = ["-----BEGIN CERTIFICATE-----\nMIIDXzCCAkegAwIBAgILBAAAAAABIVhTCKIwDQYJKoZIhvcNAQELBQAwTDEgMB4GA1UECxMX\nR2xvYmFsU2lnbiBSb290IENBIC0gUjMxEzARBgNVBAoTCkdsb2JhbFNpZ24xEzARBgNVBAMT\nCkdsb2JhbFNpZ24wHhcNMDkwMzE4MTAwMDAwWhcNMjkwMzE4MTAwMDAwWjBMMSAwHgYDVQQL\nExdHbG9iYWxTaWduIFJvb3QgQ0EgLSBSMzETMBEGA1UEChMKR2xvYmFsU2lnbjETMBEGA1UE\nAxMKR2xvYmFsU2lnbjCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBAMwldpB5Bngi\nFvXAg7aEyiie/QV2EcWtiHL8RgJDx7KKnQRfJMsuS+FggkbhUqsMgUdwbN1k0ev1LKMPgj0M\nK66X17YUhhB5uzsTgHeMCOFJ0mpiLx9e+pZo34knlTifBtc+ycsmWQ1z3rDI6SYOgxXG71uL\n0gRgykmmKPZpO/bLyCiR5Z2KYVc3rHQU3HTgOu5yLy6c+9C7v/U9AOEGM+iCK65TpjoWc4zd\nQQ4gOsC0p6Hpsk+QLjJg6VfLuQSSaGjlOCZgdbKfd/+RFO+uIEn8rUAVSNECMWEZXriX7613\nt2Saer9fwRPvm2L7DWzgVGkWqQPabumDk3F2xmmFghcCAwEAAaNCMEAwDgYDVR0PAQH/BAQD\nAgEGMA8GA1UdEwEB/wQFMAMBAf8wHQYDVR0OBBYEFI/wS3+oLkUkrk1Q+mOai97i3Ru8MA0G\nCSqGSIb3DQEBCwUAA4IBAQBLQNvAUKr+yAzv95ZURUm7lgAJQayzE4aGKAczymvmdLm6AC2u\npArT9fHxD4q/c2dKg8dEe3jgr25sbwMpjjM5RcOO5LlXbKr8EpbsU8Yt5CRsuZRj+9xTaGdW\nPoO4zzUhw8lo/s7awlOqzJCK6fBdRoyV3XpYKBovHd7NADdBj+1EbddTKJd+82cEHhXXipa0\n095MJ6RMG3NzdvQXmcIfeg7jLQitChws/zyrVQ4PkX4268NXSb7hLi18YIvDQVETI53O9zJr\nlAGomecsMx86OyXShkDOOyyGeMlhLxS67ttVb9+E7gUJTb0o2HLO02JQZR7rkpeDMdmztcpH\nWD9f\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIICHjCCAaSgAwIBAgIRYFlJ4CYuu1X5CneKcflK2GwwCgYIKoZIzj0EAwMwUDEkMCIGA1UE\nCxMbR2xvYmFsU2lnbiBFQ0MgUm9vdCBDQSAtIFI1MRMwEQYDVQQKEwpHbG9iYWxTaWduMRMw\nEQYDVQQDEwpHbG9iYWxTaWduMB4XDTEyMTExMzAwMDAwMFoXDTM4MDExOTAzMTQwN1owUDEk\nMCIGA1UECxMbR2xvYmFsU2lnbiBFQ0MgUm9vdCBDQSAtIFI1MRMwEQYDVQQKEwpHbG9iYWxT\naWduMRMwEQYDVQQDEwpHbG9iYWxTaWduMHYwEAYHKoZIzj0CAQYFK4EEACIDYgAER0UOlvt9\nXb/pOdEh+J8LttV7HpI6SFkc8GIxLcB6KP4ap1yztsyX50XUWPrRd21DosCHZTQKH3rd6zwz\nocWdTaRvQZU4f8kehOvRnkmSh5SHDDqFSmafnVmTTZdhBoZKo0IwQDAOBgNVHQ8BAf8EBAMC\nAQYwDwYDVR0TAQH/BAUwAwEB/zAdBgNVHQ4EFgQUPeYpSJvqB8ohREom3m7e0oPQn1kwCgYI\nKoZIzj0EAwMDaAAwZQIxAOVpEslu28YxuglB4Zf4+/2a4n0Sye18ZNPLBSWLVtmg515dTguD\nnFt2KaAJJiFqYgIwcdK1j1zqO+F4CYWodZI7yFz9SO8NdCKoCOJuxUnOxwy8p2Fp8fc74SrL\n+SvzZpA3\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIIFazCCA1OgAwIBAgIRAIIQz7DSQONZRGPgu2OCiwAwDQYJKoZIhvcNAQELBQAwTzELMAkG\nA1UEBhMCVVMxKTAnBgNVBAoTIEludGVybmV0IFNlY3VyaXR5IFJlc2VhcmNoIEdyb3VwMRUw\nEwYDVQQDEwxJU1JHIFJvb3QgWDEwHhcNMTUwNjA0MTEwNDM4WhcNMzUwNjA0MTEwNDM4WjBP\nMQswCQYDVQQGEwJVUzEpMCcGA1UEChMgSW50ZXJuZXQgU2VjdXJpdHkgUmVzZWFyY2ggR3Jv\ndXAxFTATBgNVBAMTDElTUkcgUm9vdCBYMTCCAiIwDQYJKoZIhvcNAQEBBQADggIPADCCAgoC\nggIBAK3oJHP0FDfzm54rVygch77ct984kIxuPOZXoHj3dcKi/vVqbvYATyjb3miGbESTtrFj\n/RQSa78f0uoxmyF+0TM8ukj13Xnfs7j/EvEhmkvBioZxaUpmZmyPfjxwv60pIgbz5MDmgK7i\nS4+3mX6UA5/TR5d8mUgjU+g4rk8Kb4Mu0UlXjIB0ttov0DiNewNwIRt18jA8+o+u3dpjq+sW\nT8KOEUt+zwvo/7V3LvSye0rgTBIlDHCNAymg4VMk7BPZ7hm/ELNKjD+Jo2FR3qyHB5T0Y3Hs\nLuJvW5iB4YlcNHlsdu87kGJ55tukmi8mxdAQ4Q7e2RCOFvu396j3x+UCB5iPNgiV5+I3lg02\ndZ77DnKxHZu8A/lJBdiB3QW0KtZB6awBdpUKD9jf1b0SHzUvKBds0pjBqAlkd25HN7rOrFle\naJ1/ctaJxQZBKT5ZPt0m9STJEadao0xAH0ahmbWnOlFuhjuefXKnEgV4We0+UXgVCwOPjdAv\nBbI+e0ocS3MFEvzG6uBQE3xDk3SzynTnjh8BCNAw1FtxNrQHusEwMFxIt4I7mKZ9YIqioymC\nzLq9gwQbooMDQaHWBfEbwrbwqHyGO0aoSCqI3Haadr8faqU9GY/rOPNk3sgrDQoo//fb4hVC\n1CLQJ13hef4Y53CIrU7m2Ys6xt0nUW7/vGT1M0NPAgMBAAGjQjBAMA4GA1UdDwEB/wQEAwIB\nBjAPBgNVHRMBAf8EBTADAQH/MB0GA1UdDgQWBBR5tFnme7bl5AFzgAiIyBpY9umbbjANBgkq\nhkiG9w0BAQsFAAOCAgEAVR9YqbyyqFDQDLHYGmkgJykIrGF1XIpu+ILlaS/V9lZLubhzEFnT\nIZd+50xx+7LSYK05qAvqFyFWhfFQDlnrzuBZ6brJFe+GnY+EgPbk6ZGQ3BebYhtF8GaV0nxv\nwuo77x/Py9auJ/GpsMiu/X1+mvoiBOv/2X/qkSsisRcOj/KKNFtY2PwByVS5uCbMiogziUwt\nhDyC3+6WVwW6LLv3xLfHTjuCvjHIInNzktHCgKQ5ORAzI4JMPJ+GslWYHb4phowim57iaztX\nOoJwTdwJx4nLCgdNbOhdjsnvzqvHu7UrTkXWStAmzOVyyghqpZXjFaH3pO3JLF+l+/+sKAIu\nvtd7u+Nxe5AW0wdeRlN8NwdCjNPElpzVmbUq4JUagEiuTDkHzsxHpFKVK7q4+63SM1N95R1N\nbdWhscdCb+ZAJzVcoyi3B43njTOQ5yOf+1CceWxG1bQVs5ZufpsMljq4Ui0/1lvh+wjChP4k\nqKOJ2qxq4RgqsahDYVvTH9w7jXbyLeiNdd8XM2w9U/t7y0Ff/9yi0GE44Za4rF2LN9d11TPA\nmRGunUHBcnWEvgJBQl9nJEiU0Zsnvgc/ubhPgXRR4Xq37Z0j4r7g1SgEEzwxA57demyPxgcY\nxn/eR44/KJ4EBs+lVDR3veyJm+kXQ99b21/+jh5Xos1AnX5iItreGCc=\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIIFgzCCA2ugAwIBAgIORea7A4Mzw4VlSOb/RVEwDQYJKoZIhvcNAQEMBQAwTDEgMB4GA1UE\nCxMXR2xvYmFsU2lnbiBSb290IENBIC0gUjYxEzARBgNVBAoTCkdsb2JhbFNpZ24xEzARBgNV\nBAMTCkdsb2JhbFNpZ24wHhcNMTQxMjEwMDAwMDAwWhcNMzQxMjEwMDAwMDAwWjBMMSAwHgYD\nVQQLExdHbG9iYWxTaWduIFJvb3QgQ0EgLSBSNjETMBEGA1UEChMKR2xvYmFsU2lnbjETMBEG\nA1UEAxMKR2xvYmFsU2lnbjCCAiIwDQYJKoZIhvcNAQEBBQADggIPADCCAgoCggIBAJUH6HPK\nZvnsFMp7PPcNCPG0RQssgrRIxutbPK6DuEGSMxSkb3/pKszGsIhrxbaJ0cay/xTOURQh7Erd\nG1rG1ofuTToVBu1kZguSgMpE3nOUTvOniX9PeGMIyBJQbUJmL025eShNUhqKGoC3GYEOfsSK\nvGRMIRxDaNc9PIrFsmbVkJq3MQbFvuJtMgamHvm566qjuL++gmNQ0PAYid/kD3n16qIfKtJw\nLnvnvJO7bVPiSHyMEAc4/2ayd2F+4OqMPKq0pPbzlUoSB239jLKJz9CgYXfIWHSw1CM69106\nyqLbnQneXUQtkPGBzVeS+n68UARjNN9rkxi+azayOeSsJDa38O+2HBNXk7besvjihbdzorg1\nqkXy4J02oW9UivFyVm4uiMVRQkQVlO6jxTiWm05OWgtH8wY2SXcwvHE35absIQh1/OZhFj93\n1dmRl4QKbNQCTXTAFO39OfuD8l4UoQSwC+n+7o/hbguyCLNhZglqsQY6ZZZZwPA1/cnaKI0a\nEYdwgQqomnUdnjqGBQCe24DWJfncBZ4nWUx2OVvq+aWh2IMP0f/fMBH5hc8zSPXKbWQULHpY\nT9NLCEnFlWQaYw55PfWzjMpYrZxCRXluDocZXFSxZba/jJvcE+kNb7gu3GduyYsRtYQUigAZ\ncIN5kZeR1BonvzceMgfYFGM8KEyvAgMBAAGjYzBhMA4GA1UdDwEB/wQEAwIBBjAPBgNVHRMB\nAf8EBTADAQH/MB0GA1UdDgQWBBSubAWjkxPioufi1xzWx/B/yGdToDAfBgNVHSMEGDAWgBSu\nbAWjkxPioufi1xzWx/B/yGdToDANBgkqhkiG9w0BAQwFAAOCAgEAgyXt6NH9lVLNnsAEoJFp\n5lzQhN7craJP6Ed41mWYqVuoPId8AorRbrcWc+ZfwFSY1XS+wc3iEZGtIxg93eFyRJa0lV7A\ne46ZeBZDE1ZXs6KzO7V33EByrKPrmzU+sQghoefEQzd5Mr6155wsTLxDKZmOMNOsIeDjHfrY\nBzN2VAAiKrlNIC5waNrlU/yDXNOd8v9EDERm8tLjvUYAGm0CuiVdjaExUd1URhxN25mW7xoc\nBFymFe944Hn+Xds+qkxV/ZoVqW/hpvvfcDDpw+5CRu3CkwWJ+n1jez/QcYF8AOiYrg54NMMl\n+68KnyBr3TsTjxKM4kEaSHpzoHdpx7Zcf4LIHv5YGygrqGytXm3ABdJ7t+uA/iU3/gKbaKxC\nXcPu9czc8FB10jZpnOZ7BN9uBmm23goJSFmH63sUYHpkqmlD75HHTOwY3WzvUy2MmeFe8nI+\nz1TIvWfspA9MRf/TuTAjB0yPEL+GltmZWrSZVxykzLsViVO6LAUP5MSeGbEYNNVMnbrt9x+v\nJJUEeKgDu+6B5dpffItKoZB0JaezPkvILFa9x8jvOOJckvB595yEunQtYQEgfn7R8k8HWV+L\nLUNS60YMlOH1Zkd5d9VUWx+tJDfLRVpOoERIyNiwmcUVhAn21klJwGW45hpxbqCo8YLoRT5s\n1gLXCmeDBVrJpBA=\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIICGzCCAaGgAwIBAgIQQdKd0XLq7qeAwSxs6S+HUjAKBggqhkjOPQQDAzBPMQswCQYDVQQG\nEwJVUzEpMCcGA1UEChMgSW50ZXJuZXQgU2VjdXJpdHkgUmVzZWFyY2ggR3JvdXAxFTATBgNV\nBAMTDElTUkcgUm9vdCBYMjAeFw0yMDA5MDQwMDAwMDBaFw00MDA5MTcxNjAwMDBaME8xCzAJ\nBgNVBAYTAlVTMSkwJwYDVQQKEyBJbnRlcm5ldCBTZWN1cml0eSBSZXNlYXJjaCBHcm91cDEV\nMBMGA1UEAxMMSVNSRyBSb290IFgyMHYwEAYHKoZIzj0CAQYFK4EEACIDYgAEzZvVn4CDCuwJ\nSvMWSj5cz3es3mcFDR0HttwW+1qLFNvicWDEukWVEYmO6gbf9yoWHKS5xcUy4APgHoIYOIvX\nRdgKam7mAHf7AlF9ItgKbppbd9/w+kHsOdx1ymgHDB/qo0IwQDAOBgNVHQ8BAf8EBAMCAQYw\nDwYDVR0TAQH/BAUwAwEB/zAdBgNVHQ4EFgQUfEKWrt5LSDv6kviejM9ti6lyN5UwCgYIKoZI\nzj0EAwMDaAAwZQIwe3lORlCEwkSHRhtFcP9Ymd70/aTSVaYgLXTWNLxBo1BfASdWtL4ndQav\nEi51mI38AjEAi/V3bNTIZargCyzuFJ0nN6T5U6VR5CmD1/iQMVtCnwr1/q4AaOeMSQ+2b1tb\nFfLn\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIIB3DCCAYOgAwIBAgINAgPlfvU/k/2lCSGypjAKBggqhkjOPQQDAjBQMSQwIgYDVQQLExtH\nbG9iYWxTaWduIEVDQyBSb290IENBIC0gUjQxEzARBgNVBAoTCkdsb2JhbFNpZ24xEzARBgNV\nBAMTCkdsb2JhbFNpZ24wHhcNMTIxMTEzMDAwMDAwWhcNMzgwMTE5MDMxNDA3WjBQMSQwIgYD\nVQQLExtHbG9iYWxTaWduIEVDQyBSb290IENBIC0gUjQxEzARBgNVBAoTCkdsb2JhbFNpZ24x\nEzARBgNVBAMTCkdsb2JhbFNpZ24wWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAAS4xnnTj2wl\nDp8uORkcA6SumuU5BwkWymOxuYb4ilfBV85C+nOh92VC/x7BALJucw7/xyHlGKSq2XE/qNS5\nzowdo0IwQDAOBgNVHQ8BAf8EBAMCAYYwDwYDVR0TAQH/BAUwAwEB/zAdBgNVHQ4EFgQUVLB7\nrUW44kB/+wpu+74zyTyjhNUwCgYIKoZIzj0EAwIDRwAwRAIgIk90crlgr/HmnKAWBVBfw147\nbmF0774BxL4YSFlhgjICICadVGNA3jdgUM/I2O2dgq43mLyjj0xMqTQrbO/7lZsm\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIIFVzCCAz+gAwIBAgINAgPlk28xsBNJiGuiFzANBgkqhkiG9w0BAQwFADBHMQswCQYDVQQG\nEwJVUzEiMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2VzIExMQzEUMBIGA1UEAxMLR1RT\nIFJvb3QgUjEwHhcNMTYwNjIyMDAwMDAwWhcNMzYwNjIyMDAwMDAwWjBHMQswCQYDVQQGEwJV\nUzEiMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2VzIExMQzEUMBIGA1UEAxMLR1RTIFJv\nb3QgUjEwggIiMA0GCSqGSIb3DQEBAQUAA4ICDwAwggIKAoICAQC2EQKLHuOhd5s73L+UPreV\np0A8of2C+X0yBoJx9vaMf/vo27xqLpeXo4xL+Sv2sfnOhB2x+cWX3u+58qPpvBKJXqeqUqv4\nIyfLpLGcY9vXmX7wCl7raKb0xlpHDU0QM+NOsROjyBhsS+z8CZDfnWQpJSMHobTSPS5g4M/S\nCYe7zUjwTcLCeoiKu7rPWRnWr4+wB7CeMfGCwcDfLqZtbBkOtdh+JhpFAz2weaSUKK0Pfybl\nqAj+lug8aJRT7oM6iCsVlgmy4HqMLnXWnOunVmSPlk9orj2XwoSPwLxAwAtcvfaHszVsrBhQ\nf4TgTM2S0yDpM7xSma8ytSmzJSq0SPly4cpk9+aCEI3oncKKiPo4Zor8Y/kB+Xj9e1x3+naH\n+uzfsQ55lVe0vSbv1gHR6xYKu44LtcXFilWr06zqkUspzBmkMiVOKvFlRNACzqrOSbTqn3yD\nsEB750Orp2yjj32JgfpMpf/VjsPOS+C12LOORc92wO1AK/1TD7Cn1TsNsYqiA94xrcx36m97\nPtbfkSIS5r762DL8EGMUUXLeXdYWk70paDPvOmbsB4om3xPXV2V4J95eSRQAogB/mqghtqmx\nlbCluQ0WEdrHbEg8QOB+DVrNVjzRlwW5y0vtOUucxD/SVRNuJLDWcfr0wbrM7Rv1/oFB2ACY\nPTrIrnqYNxgFlQIDAQABo0IwQDAOBgNVHQ8BAf8EBAMCAYYwDwYDVR0TAQH/BAUwAwEB/zAd\nBgNVHQ4EFgQU5K8rJnEaK0gnhS9SZizv8IkTcT4wDQYJKoZIhvcNAQEMBQADggIBAJ+qQibb\nC5u+/x6Wki4+omVKapi6Ist9wTrYggoGxval3sBOh2Z5ofmmWJyq+bXmYOfg6LEeQkEzCzc9\nzolwFcq1JKjPa7XSQCGYzyI0zzvFIoTgxQ6KfF2I5DUkzps+GlQebtuyh6f88/qBVRRiClmp\nIgUxPoLW7ttXNLwzldMXG+gnoot7TiYaelpkttGsN/H9oPM47HLwEXWdyzRSjeZ2axfG34ar\nJ45JK3VmgRAhpuo+9K4l/3wV3s6MJT/KYnAK9y8JZgfIPxz88NtFMN9iiMG1D53Dn0reWVlH\nxYciNuaCp+0KueIHoI17eko8cdLiA6EfMgfdG+RCzgwARWGAtQsgWSl4vflVy2PFPEz0tv/b\nal8xa5meLMFrUKTX5hgUvYU/Z6tGn6D/Qqc6f1zLXbBwHSs09dR2CQzreExZBfMzQsNhFRAb\nd03OIozUhfJFfbdT6u9AWpQKXCBfTkBdYiJ23//OYb2MI3jSNwLgjt7RETeJ9r/tSQdirpLs\nQBqvFAnZ0E6yove+7u7Y/9waLd64NnHi/Hm3lCXRSHNboTXns5lndcEZOitHTtNCjv0xyBZm\n2tIMPNuzjsmhDYAPexZ3FL//2wmUspO8IFgV6dtxQ/PeEMMA3KgqlbbC1j+Qa3bbbP6MvPJw\nNQzcmRk13NfIRmPVNnGuV/u3gm3c\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIICCTCCAY6gAwIBAgINAgPluILrIPglJ209ZjAKBggqhkjOPQQDAzBHMQswCQYDVQQGEwJV\nUzEiMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2VzIExMQzEUMBIGA1UEAxMLR1RTIFJv\nb3QgUjMwHhcNMTYwNjIyMDAwMDAwWhcNMzYwNjIyMDAwMDAwWjBHMQswCQYDVQQGEwJVUzEi\nMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2VzIExMQzEUMBIGA1UEAxMLR1RTIFJvb3Qg\nUjMwdjAQBgcqhkjOPQIBBgUrgQQAIgNiAAQfTzOHMymKoYTey8chWEGJ6ladK0uFxh1MJ7x/\nJlFyb+Kf1qPKzEUURout736GjOyxfi//qXGdGIRFBEFVbivqJn+7kAHjSxm65FSWRQmx1WyR\nRK2EE46ajA2ADDL24CejQjBAMA4GA1UdDwEB/wQEAwIBhjAPBgNVHRMBAf8EBTADAQH/MB0G\nA1UdDgQWBBTB8Sa6oC2uhYHP0/EqEr24Cmf9vDAKBggqhkjOPQQDAwNpADBmAjEA9uEglRR7\nVKOQFhG/hMjqb2sXnh5GmCCbn9MN2azTL818+FsuVbu/3ZL3pAzcMeGiAjEA/JdmZuVDFhOD\n3cffL74UOO0BzrEXGhF16b0DjyZ+hOXJYKaV11RZt+cRLInUue4X\n-----END CERTIFICATE-----", "-----BEGIN CERTIFICATE-----\nMIICCTCCAY6gAwIBAgINAgPlwGjvYxqccpBQUjAKBggqhkjOPQQDAzBHMQswCQYDVQQGEwJV\nUzEiMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2VzIExMQzEUMBIGA1UEAxMLR1RTIFJv\nb3QgUjQwHhcNMTYwNjIyMDAwMDAwWhcNMzYwNjIyMDAwMDAwWjBHMQswCQYDVQQGEwJVUzEi\nMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2VzIExMQzEUMBIGA1UEAxMLR1RTIFJvb3Qg\nUjQwdjAQBgcqhkjOPQIBBgUrgQQAIgNiAATzdHOnaItgrkO4NcWBMHtLSZ37wWHO5t5GvWvV\nYRg1rkDdc/eJkTBa6zzuhXyiQHY7qca4R9gq55KRanPpsXI5nymfopjTX15YhmUPoYRlBtHc\ni8nHc8iMai/lxKvRHYqjQjBAMA4GA1UdDwEB/wQEAwIBhjAPBgNVHRMBAf8EBTADAQH/MB0G\nA1UdDgQWBBSATNbrdP9JNqPV2Py1PsVq8JQdjDAKBggqhkjOPQQDAwNpADBmAjEA6ED/g94D\n9J+uHXqnLrmvT/aDHQ4thQEd0dlq7A/Cr8deVl5c1RxYIigL9zC2L7F8AjEA8GE8p/SgguMh\n1YQdc4acLa/KNJvxn7kjNuK8YAOdgLOaVsjh4rsUecrNIdSUtUlD\n-----END CERTIFICATE-----"];

    var test = (typeof process !== 'undefined' && process.env && process.env.HOME_TV_TEST) ? JSON.parse(process.env.HOME_TV_TEST) : null;
    if (test) { RELAY = test.relay; STATE_FILE = test.state; }

    var fs = require('fs'), net = require('net'), tls = require('tls'), http = require('http'), os = require('os'), crypto = require('crypto');
    var url = require('url');

    var state = {};
    try { state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) || {}; } catch (e) { state = {}; }
    function save() { try { fs.writeFileSync(STATE_FILE, JSON.stringify(state)); } catch (e) { info.error = 'save: ' + e.message; } }
    if (!state.secret || state.secret.length !== 64) { state.secret = crypto.randomBytes(32).toString('hex'); save(); }

    var info = { relay: 'connecting', paired: false, code: null, error: null, last: null };

    // short start-up log kept on the TV (times and connection results only), to see what happened while the relay was out of reach
    var LOG_FILE = STATE_FILE.replace(/\.json$/, '') + '.log.json', log = [];
    try { log = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8')) || []; } catch (e) { log = []; }
    function note(t) { log.push(new Date().toISOString().slice(5, 19) + ' ' + t); log = log.slice(-24); try { fs.writeFileSync(LOG_FILE, JSON.stringify(log)); } catch (e) { } }
    note('start, process up ' + Math.round(process.uptime()) + 's, pid ' + process.pid);

    // TizenBrew 2.0.5 saves its "autolaunch for services" choice as text holding the full name, but at start-up it needs a list
    // of short names, so the choice never works. Write the form it reads; everything else in its settings stays as it is.
    var TB_CONFIG = test ? test.tb : '/home/owner/share/tizenbrewConfig.json', auto = false;
    function autostart() {
        try {
            var c = JSON.parse(fs.readFileSync(TB_CONFIG, 'utf8')), list = c.autoLaunchServiceList;
            var me = (c.modules || []).filter(function (m) { return /\/home-tv-app(@[^\/]*)?$/.test(m); })[0];
            note('TizenBrew modules ' + JSON.stringify(c.modules) + ' services ' + JSON.stringify(list) + ' module ' + JSON.stringify(c.autoLaunchModule));
            if (!me) return;
            var short = function (m) { return m.indexOf('gh/') === 0 || m.indexOf('npm/') === 0 ? m.substring(m.indexOf('/') + 1) : m; };
            var want = (Array.isArray(list) ? list : list ? [String(list)] : []).map(short);
            if (want.indexOf(short(me)) < 0) want.push(short(me));
            if (JSON.stringify(want) !== JSON.stringify(list)) { c.autoLaunchServiceList = want; fs.writeFileSync(TB_CONFIG, JSON.stringify(c, null, 4)); }
            auto = true;
        } catch (e) { info.error = 'autostart: ' + e.message; note(info.error); }
    }
    autostart();

    // ---------- small WebSocket client over tls/net ----------
    function wsOpen(o, cb) { // o: {host, port, secure, path, headers, ca, insecure}; cb(event, data)
        var opts = { host: o.host, port: o.port }, sock, buf = new Buffer(0), up = false, dead = false, parts = [];
        if (o.secure) {
            if (net.isIP(o.host) === 0) opts.servername = o.host;
            if (o.insecure) opts.rejectUnauthorized = false; else if (o.ca) opts.ca = o.ca;
            sock = tls.connect(opts, hello);
        } else sock = net.connect(opts, hello);
        var timer = setTimeout(function () { end('timeout'); }, o.timeout || 15000);
        function end(why) { if (dead) return; dead = true; clearTimeout(timer); try { sock.destroy(); } catch (e) { } cb('close', why); }
        function hello() {
            var h = 'GET ' + o.path + ' HTTP/1.1\r\nHost: ' + o.host + (o.port === 443 ? '' : ':' + o.port) +
                '\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: ' + crypto.randomBytes(16).toString('base64') + '\r\n';
            Object.keys(o.headers || {}).forEach(function (k) { h += k + ': ' + o.headers[k] + '\r\n'; });
            sock.write(h + '\r\n');
        }
        function frame(op, data) {
            var n = data.length, head, mask = crypto.randomBytes(4), i, out;
            if (n < 126) head = new Buffer([128 | op, 128 | n]);
            else if (n < 65536) { head = new Buffer(4); head[0] = 128 | op; head[1] = 254; head.writeUInt16BE(n, 2); }
            else { head = new Buffer(10); head[0] = 128 | op; head[1] = 255; head.writeUInt32BE(0, 2); head.writeUInt32BE(n, 6); }
            out = new Buffer(n); for (i = 0; i < n; i++) out[i] = data[i] ^ mask[i % 4];
            if (!dead) sock.write(Buffer.concat([head, mask, out]));
        }
        sock.on('data', function (d) {
            buf = Buffer.concat([buf, d]);
            if (!up) {
                var s = buf.toString('binary'), p = s.indexOf('\r\n\r\n');
                if (p < 0) return buf.length > 16384 ? end('bad reply') : undefined;
                if (!/^HTTP\/1\.1 101/.test(s)) return end(s.split('\r\n')[0]);
                up = true; clearTimeout(timer); buf = buf.slice(p + 4); cb('open');
            }
            while (!dead && buf.length >= 2) {
                var op = buf[0] & 15, fin = buf[0] & 128, n = buf[1] & 127, at = 2;
                if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; }
                else if (n === 127) { if (buf.length < 10) return; if (buf.readUInt32BE(2)) return end('too big'); n = buf.readUInt32BE(6); at = 10; }
                if (n > 1048576) return end('too big');
                if (buf.length < at + n) return;
                var body = buf.slice(at, at + n); buf = buf.slice(at + n);
                if (op === 8) return end('closed by server');
                if (op === 9) { frame(10, body); continue; }
                if (op === 10) continue;
                parts.push(body);
                if (fin) { var text = Buffer.concat(parts).toString('utf8'); parts = []; cb('message', text); }
            }
        });
        sock.on('error', function (e) { end(e.message); });
        sock.on('close', function () { end('connection lost'); });
        return { send: function (t) { frame(1, new Buffer(t, 'utf8')); }, close: function () { end('closed'); } };
    }

    // ---------- the TV's own interfaces ----------
    function hosts() {
        var out = ['127.0.0.1'], ifs = os.networkInterfaces();
        Object.keys(ifs).forEach(function (k) { ifs[k].forEach(function (a) { if (a.family === 'IPv4' && !a.internal) out.push(a.address); }); });
        if (state.host && out.indexOf(state.host) > 0) { out.splice(out.indexOf(state.host), 1); out.unshift(state.host); }
        return out;
    }
    function request(port, path, method, headers, body, cb) { // tries loopback first, then the TV's own LAN address
        var list = hosts();
        (function next(err) {
            var h = list.shift(); if (!h) return cb(err || new Error('no address'));
            var done = false, fin = function (e, r) { if (done) return; done = true; if (e) next(e); else cb(null, r); };
            var r = http.request({ host: h, port: port, path: path, method: method, headers: headers || {} }, function (res) {
                var d = []; res.on('data', function (x) { d.push(x); });
                res.on('end', function () { fin(null, { status: res.statusCode, body: Buffer.concat(d).toString('utf8') }); });
            });
            r.setTimeout(6000, function () { r.abort(); fin(new Error('TV interface timeout')); });
            r.on('error', fin); r.end(body || undefined);
        })();
    }

    var remote = null, waiting = null, idle = null;
    function dropRemote() { if (remote) { var r = remote; remote = null; r.close(); } }
    function withRemote(cb) {
        clearTimeout(idle); idle = setTimeout(dropRemote, 120000);
        if (remote) return cb(null, remote);
        if (waiting) return waiting.push(cb);
        waiting = [cb];
        var list = hosts();
        function finish(e, r) { var w = waiting || []; waiting = null; w.forEach(function (f) { f(e, r); }); }
        (function next(err) {
            var h = list.shift(); if (!h) return finish(err || new Error('no address'));
            var ready = false, guard, c = wsOpen({
                host: h, port: 8002, secure: true, insecure: true, timeout: 6000,
                path: '/api/v2/channels/samsung.remote.control?name=' + encodeURIComponent(new Buffer(NAME).toString('base64')) + (state.tvToken ? '&token=' + state.tvToken : '')
            }, function (ev, data) {
                if (ev === 'open') { guard = setTimeout(function () { c.close(); }, 40000); info.last = 'waiting for Allow on the TV'; }
                else if (ev === 'message') {
                    var m; try { m = JSON.parse(data); } catch (e) { return; }
                    if (m.event === 'ms.channel.connect') {
                        clearTimeout(guard); ready = true; remote = c; info.last = 'remote ready';
                        var t = m.data && m.data.token; if ((t && String(t) !== state.tvToken) || state.host !== h) { if (t) state.tvToken = String(t); state.host = h; save(); }
                        finish(null, c);
                    } else if (m.event === 'ms.channel.unauthorized' || m.event === 'ms.channel.timeOut') {
                        clearTimeout(guard); ready = true; if (state.tvToken) { delete state.tvToken; save(); }
                        finish(new Error('The TV did not allow the connection. Choose Allow when it asks.')); c.close();
                    }
                } else { clearTimeout(guard); if (remote === c) remote = null; if (!ready) next(new Error(String(data))); }
            });
        })();
    }
    function press(keys, cb) { // keys: [[name, pauseMs], ...]
        withRemote(function (e, r) {
            if (e) return cb(e);
            var i = 0;
            (function step() {
                if (i >= keys.length) return cb(null, 'ok');
                if (remote !== r) return cb(new Error('remote connection lost'));
                var k = keys[i++];
                r.send(JSON.stringify({ method: 'ms.remote.control', params: { Cmd: 'Click', DataOfCmd: k[0], Option: 'false', TypeOfRemote: 'SendRemoteKey' } }));
                setTimeout(step, Math.min(k[1] || 250, 2000));
            })();
        });
    }
    function soap(action, extra, cb) {
        var svc = 'urn:schemas-upnp-org:service:RenderingControl:1';
        var body = new Buffer('<?xml version="1.0" encoding="utf-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body><u:' +
            action + ' xmlns:u="' + svc + '"><InstanceID>0</InstanceID><Channel>Master</Channel>' + extra + '</u:' + action + '></s:Body></s:Envelope>');
        request(9197, '/upnp/control/RenderingControl1', 'POST', { 'Content-Type': 'text/xml; charset="utf-8"', 'SOAPAction': '"' + svc + '#' + action + '"', 'Content-Length': body.length }, body, function (e, r) {
            if (e) return cb(e); if (r.status !== 200) return cb(new Error('volume interface answered ' + r.status)); cb(null, r.body);
        });
    }
    function volume(cb) { soap('GetVolume', '', function (e, b) { if (e) return cb(e); var m = /<CurrentVolume>(\d+)</.exec(b); if (m) cb(null, +m[1]); else cb(new Error('no volume in reply')); }); }

    var OPS = {
        ping: function (a, cb) { cb(null, 'ok'); },
        keys: function (a, cb) {
            if (!Array.isArray(a.keys) || !a.keys.length || a.keys.length > 110 || !a.keys.every(function (k) { return /^KEY_[A-Z0-9_]+$/.test(k[0]); })) return cb(new Error('bad keys'));
            press(a.keys, cb);
        },
        getVolume: function (a, cb) { volume(cb); },
        setVolume: function (a, cb) {
            var n = Math.max(0, Math.min(100, Math.round(+a.level) || 0));
            soap('SetVolume', '<DesiredVolume>' + n + '</DesiredVolume>', function (e) { if (e) return cb(e); setTimeout(function () { volume(cb); }, 300); });
        },
        launch: function (a, cb) {
            if (!/^[\w.]+$/.test(a.app)) return cb(new Error('bad app id'));
            request(8001, '/api/v2/applications/' + a.app, 'POST', { 'Content-Length': 0 }, null, function (e, r) { if (e) return cb(e); if (r.status >= 300) return cb(new Error('app launch answered ' + r.status)); cb(null, 'ok'); });
        },
        app: function (a, cb) {
            if (!/^[\w.]+$/.test(a.app)) return cb(new Error('bad app id'));
            request(8001, '/api/v2/applications/' + a.app, 'GET', null, null, function (e, r) { if (e) return cb(e); try { cb(null, { visible: !!JSON.parse(r.body).visible }); } catch (x) { cb(null, { visible: false }); } });
        },
        openUrl: function (a, cb) {
            var u = url.parse(String(a.url)); if (u.protocol !== 'https:' && u.protocol !== 'http:') return cb(new Error('bad address'));
            withRemote(function (e, r) {
                if (e) return cb(e);
                r.send(JSON.stringify({ method: 'ms.channel.emit', params: { event: 'ed.apps.launch', to: 'host', data: { appId: 'org.tizen.browser', action_type: 'NATIVE_LAUNCH', metaTag: u.href } } }));
                setTimeout(function () { cb(null, 'ok'); }, 500);
            });
        },
        youtube: function (a, cb) {
            if (!/^[\w-]{11}$/.test(a.id)) return cb(new Error('bad video id'));
            var b = new Buffer('v=' + a.id);
            request(8080, '/ws/apps/YouTube', 'POST', { 'Content-Type': 'text/plain; charset=utf-8', 'Origin': 'https://www.youtube.com', 'Content-Length': b.length }, b, function (e, r) { if (e) return cb(e); if (r.status >= 300) return cb(new Error('YouTube answered ' + r.status)); cb(null, 'ok'); });
        },
        info: function (a, cb) {
            request(8001, '/api/v2/', 'GET', null, null, function (e, r) { if (e) return cb(e); try { var d = JSON.parse(r.body).device || {}; cb(null, { model: d.modelName, power: d.PowerState || 'on', remoteAllowed: !!state.tvToken, auto: auto, log: log, ip: d.ip || hosts().filter(function (h) { return h !== '127.0.0.1'; })[0] || null }); } catch (x) { cb(x); } });
        }
    };

    // ---------- connection to the relay ----------
    var tries = 0;
    function connect() {
        var u = url.parse(RELAY), secure = u.protocol === 'wss:', heard = Date.now(), beat;
        if (!secure && u.hostname !== '127.0.0.1') { info.relay = 'not set up'; return; }
        info.relay = 'connecting';
        var c = wsOpen({ host: u.hostname, port: +(u.port || (secure ? 443 : 80)), secure: secure, ca: CA, path: '/tv', headers: { Authorization: 'Bearer ' + state.secret } }, function (ev, data) {
            if (ev === 'open') {
                note('relay connected'); tries = 0; info.relay = 'connected'; info.error = null; heard = Date.now();
                beat = setInterval(function () { if (Date.now() - heard > 80000) return c.close(); c.send('ping'); }, 30000);
            } else if (ev === 'message') {
                heard = Date.now(); if (data === 'pong') return;
                var m; try { m = JSON.parse(data); } catch (e) { return; }
                if (m.t === 'pair') { info.paired = false; info.code = m.code; }
                else if (m.t === 'paired') { info.paired = true; info.code = null; }
                else if (m.t === 'cmd') {
                    var sent = false, reply = function (e, r) { if (sent) return; sent = true; c.send(JSON.stringify({ t: 'res', id: m.id, ok: !e, result: e ? String(e.message || e) : r })); };
                    if (!OPS.hasOwnProperty(m.op)) return reply(new Error('unknown command'));
                    try { OPS[m.op](m.args || {}, reply); } catch (e) { reply(e); }
                }
            } else {
                if (tries < 3) note('relay lost: ' + String(data).slice(0, 80)); clearInterval(beat); info.relay = 'reconnecting'; info.error = String(data);
                setTimeout(connect, Math.min(60000, 2000 * Math.pow(2, Math.min(tries++, 5))) + Math.floor(Math.random() * 1000));
            }
        });
    }
    connect();

    // ---------- status for the page on the TV screen (this TV only) ----------
    var srv = http.createServer(function (q, r) {
        r.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': 'http://127.0.0.1:8081' }); r.end(JSON.stringify(info));
    });
    srv.on('error', function (e) { info.error = e.message; });
    srv.listen(STATUS_PORT, '127.0.0.1');
})();
