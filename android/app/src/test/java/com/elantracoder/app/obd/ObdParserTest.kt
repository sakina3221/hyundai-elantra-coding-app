package com.elantracoder.app.obd

import com.elantracoder.app.model.TroubleCode
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ObdParserTest {
    @Test fun decodesStandardRpm() {
        assertEquals(2019.0, ObdParser.rpm("7E8 04 41 0C 1F 8C".replace("7E8 04 ", ""))!!, 0.0)
        assertEquals(2019.0, ObdParser.rpm("410C1F8C")!!, 0.0)
    }

    @Test fun decodesPidSupportWithoutInventingBits() {
        val supported = ObdParser.supportedPids("4100BE1FA813", 0)
        assertTrue(0x01 in supported)
        assertTrue(0x0C in supported)
        assertTrue(0x20 in supported)
        assertTrue(0x02 !in supported)
    }

    @Test fun noDataMeansNoCodes() {
        assertTrue(ObdParser.troubleCodes("NO DATA", TroubleCode.Kind.STORED).isEmpty())
    }

    @Test fun decodesDtcNibbles() {
        val codes = ObdParser.troubleCodes("43010300000000", TroubleCode.Kind.STORED)
        assertEquals("P0103", codes.single().code)
    }

    @Test fun invalidReadingStaysNull() {
        assertNull(ObdParser.coolant("NO DATA"))
        assertNull(ObdParser.rpm("410C01"))
    }

    @Test fun decodesMultilineVin() {
        val raw = "0:490201414243\r1:44454647484A4B\r2:4C4D4E50525354>"
        assertEquals("ABCDEFGHJKLMNPRST", ObdParser.vin(raw))
    }

    @Test fun mode09SupportIsIndependent() {
        val supported = ObdParser.supportedItems("0900 response", 0x09, 0)
        assertTrue(supported.isEmpty())
        val bits = ObdParser.supportedItems("490040000000", 0x09, 0)
        assertTrue(0x02 in bits)
        assertTrue(0x01 !in bits)
    }
}
